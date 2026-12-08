# Thaheen website: export the recorded EEG behind the live demo's samples
# ==========================================================================================
# Paste this into a Colab cell and run it; a CPU runtime is enough. It reads ImageNet-EEG's
# eeg_5_95_std.pth from your Google Drive (the file the notebooks use), takes the trial each
# demo image was generated from (that photo, that participant) and downloads eeg.zip. Unzip
# it into web/public/, so that you get web/public/eeg/index.json, and the demo's EEG viewer
# shows these recordings instead of its simulation. A copy of the zip is saved to Drive too.
#
# Each trial is cut as the model reads it, 20-460 ms after the photo appears, at the file's
# 1 kHz, with the 50 and 100 Hz mains hum removed as in finetuning_imagenet_v3.ipynb. It is
# not resampled to 250 Hz or whitened: those steps prepare the signal for the model, and the
# viewer shows it as recorded.
#
# Output, one recording per demo sample (web/src/data/samples.json):
#   eeg/<sample id>.bin  128 x 440 int16, little-endian, one sensor after another in the
#                        file's row order; value = int16 x the recording's scale
#   eeg/index.json       unit, timing, the 128 sensor names in row order, a typical amplitude
#                        (it sets the viewer's sensitivity) and, per sample, its file, scale
#                        and trial number in eeg_5_95_std.pth
import json, os, re, shutil, time, zipfile
import numpy as np
import torch

MYDRIVE = '/content/drive/MyDrive'
EEG_FILE = 'eeg_5_95_std.pth'
WORK = '/content/thaheen_eeg'                      # eeg/ and eeg.zip are written here
DRIVE_COPY = MYDRIVE + '/eeg2img/site/eeg.zip'     # and the zip is copied here

# eeg_5_95_std.pth holds standardized signals (the "std"): each sensor in its own standard
# deviations, not in microvolts. The site shows values in this unit.
UNIT = 'SD'

# The demo's samples (web/src/data/samples.json): <photo>_p<participant>.
SAMPLE_IDS = '''
n02106662_16778_p2 n02124075_6197_p2 n02389026_3269_p2 n02389026_6377_p2
n02389026_724_p2 n02492035_16430_p2 n02690373_9676_p2 n02906734_3648_p2
n02951358_29817_p2 n03272010_1242_p2 n03272562_4339_p2 n03445777_6397_p2
n03452741_1177_p2 n03452741_2982_p2 n03775071_6122_p2 n03792782_122_p2
n03792782_442_p2 n03888257_16741_p2 n03982430_4411_p2 n03982430_7125_p2
n04044716_17472_p2 n04044716_555_p2 n07873807_3354_p2 n11939491_10024_p2
n11939491_16390_p2 n11939491_5055_p2 n11939491_51732_p2 n11939491_59345_p2
n13054560_8062_p2 n02106662_62679_p4 n02124075_14886_p4 n02124075_6197_p4
n02504458_2716_p4 n02690373_20090_p4 n02690373_9676_p4 n02992529_35743_p4
n03063599_5019_p4 n03063599_858_p4 n03100240_10410_p4 n03100240_20935_p4
n03100240_3310_p4 n03180011_4255_p4 n03180011_4854_p4 n03180011_9576_p4
n03180011_9698_p4 n03445777_15294_p4 n03445777_2493_p4 n03445777_2548_p4
n03445777_6397_p4 n03445777_9216_p4 n03452741_2982_p4 n03590841_6382_p4
n03792782_442_p4 n04069434_3119_p4 n04120489_5424_p4 n07873807_3354_p4
n11939491_10024_p4 n11939491_16390_p4
'''.split()

# The file's 128 rows, by electrode (LAYOUT_128 in finetuning_imagenet_v3.ipynb).
LAYOUT_128 = '''
Fp1 Fp2 F7 F3 Fz F4 F8 FC5 FC1 FC2 FC6 T7 C3 Cz C4 T8 TP9 CP5 CP1 CP2 CP6 TP10 P7 P3 Pz P4 P8 PO9 O1 Oz O2 PO10
AF7 AF3 AF4 AF8 F5 F1 F2 F6 FT9 FT7 FC3 FC4 FT8 FT10 C5 C1 C2 C6 TP7 CP3 CPz CP4 TP8 P5 P1 P2 P6 PO7 PO3 POz PO4 PO8
AFp1 AFp2 FFT9h FFT7h FFC5h FFC3h FFC1h FFC2h FFC4h FFC6h FFT8h FFT10h TTP7h CCP5h CCP3h CCP1h CCP2h CCP4h CCP6h TTP8h
P9 PPO9h PPO5h PPO1h PPO2h PPO6h PPO10h P10 I1 OI1h OI2h I2
Fpz F9 AFF5h AFF1h AFF2h AFF6h F10 FTT9h FTT7h FCC5h FCC3h FCC1h FCC2h FCC4h FCC6h FTT8h FTT10h TPP9h TPP7h CPP5h
CPP3h CPP1h CPP2h CPP4h CPP6h TPP8h TPP10h POO9h POO1 POO2 POO10h Iz
'''.split()
assert len(LAYOUT_128) == 128 and len(set(LAYOUT_128)) == 128

FS = 1000                  # Hz, as recorded
T_FIT = 460                # the mains hum is fitted on 0-460 ms, as in the notebook
WINDOW = slice(20, 460)    # 20-460 ms: the window the model reads (DreamDiffusion's eeg[20:460])
KEEP = (450, 600)          # trial lengths the model used (DreamDiffusion's filter)


def find_eeg_file():
    """Where the notebooks found it, then anywhere on My Drive up to 6 folders down."""
    for p in (f'{MYDRIVE}/{EEG_FILE}', f'{MYDRIVE}/eeg2img/imagenet_eeg/{EEG_FILE}', f'{MYDRIVE}/data/{EEG_FILE}'):
        if os.path.isfile(p):
            return p
    for root, dirs, files in os.walk(MYDRIVE, followlinks=True):
        if EEG_FILE in files:
            return os.path.join(root, EEG_FILE)
        rel = os.path.relpath(root, MYDRIVE)
        depth = 0 if rel == '.' else rel.count(os.sep) + 1
        dirs[:] = [] if depth >= 5 else [d for d in dirs if not d.startswith('.Trash')]
    raise FileNotFoundError(f'{EEG_FILE} is not on your Drive. Get it from https://tinyurl.com/eeg-visual-classification, '
                            f'put it anywhere in My Drive and run this cell again.')


def mains_projector(n, fs, freqs=(50, 100)):
    """Projection onto sines and cosines at the mains frequencies (finetuning_imagenet_v3.ipynb)."""
    t = np.arange(n) / fs
    D = np.stack([f(2 * np.pi * fr * t) for fr in freqs for f in (np.sin, np.cos)], 1)
    return D @ np.linalg.pinv(D)


def export():
    if not os.path.isdir(MYDRIVE):
        from google.colab import drive
        drive.mount('/content/drive')
    path = find_eeg_file()
    print(f'Reading {path} (several GB: a minute or two)')
    t0 = time.time()
    obj = torch.load(path, map_location='cpu', weights_only=False)
    ds, images = obj['dataset'], [str(n) for n in obj['images']]
    print(f'  {len(ds)} trials of {len(images)} photos, participants '
          f'{sorted({int(d["subject"]) for d in ds})}, read in {time.time() - t0:.0f} s')

    trials = {}
    for i, d in enumerate(ds):
        trials.setdefault((images[int(d['image'])], int(d['subject'])), []).append(i)

    H = mains_projector(T_FIT, FS)
    out = os.path.join(WORK, 'eeg')
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    recordings, missing = {}, []
    for sid in SAMPLE_IDS:
        photo, participant = re.fullmatch(r'(.+)_p(\d+)', sid).groups()
        found = [i for i in trials.get((photo, int(participant)), [])
                 if KEEP[0] <= ds[i]['eeg'].shape[-1] <= KEEP[1]]
        if not found:
            missing.append(sid)
            continue
        if len(found) > 1:
            print(f'  !! {sid}: {len(found)} trials of this photo and participant; using the first')
        i = found[0]
        e = np.asarray(ds[i]['eeg'], dtype=np.float64)
        assert e.shape[0] == 128, f'trial {i} has {e.shape[0]} rows, expected 128'
        e = e[:, :T_FIT]
        if e.shape[1] < T_FIT:                     # 450-459 samples: reflect-padded, as in the notebook
            e = np.pad(e, ((0, 0), (0, T_FIT - e.shape[1])), mode='reflect')
        x = (e - e @ H)[:, WINDOW]                 # mains hum removed, then 20-460 ms
        scale = float(np.abs(x).max()) / 32767 or 1.0
        np.round(x / scale).astype('<i2').tofile(os.path.join(out, f'{sid}.bin'))
        recordings[sid] = {'file': f'{sid}.bin', 'scale': scale, 'trial': i,
                           'typical': float(np.median(np.sqrt((x ** 2).mean(1))))}
    assert recordings, 'None of the demo samples is in this file.'

    # Median over recordings of the median RMS over sensors: one sensitivity for every trial,
    # so their sizes can be compared on the site.
    typical = float(np.median([r['typical'] for r in recordings.values()]))
    index = {
        'about': 'Recorded EEG for the Thaheen demo, written by export_demo_eeg.py',
        'source': f'ImageNet-EEG (Spampinato et al., 2017), {EEG_FILE}',
        'processing': '5-95 Hz as published; 50 and 100 Hz mains hum removed per trial; 20-460 ms after the photo appears',
        'unit': UNIT,
        'rate': FS,
        'start_ms': WINDOW.start * 1000 // FS,
        'samples': WINDOW.stop - WINDOW.start,
        'format': 'int16 little-endian, 128 sensors x samples, one sensor after another; value = int16 x scale',
        'channels': LAYOUT_128,
        'typical': typical,
        'recordings': recordings,
    }
    with open(os.path.join(out, 'index.json'), 'w') as f:
        json.dump(index, f, indent=1)

    zip_path = os.path.join(WORK, 'eeg.zip')
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for name in sorted(os.listdir(out)):
            z.write(os.path.join(out, name), f'eeg/{name}')
    os.makedirs(os.path.dirname(DRIVE_COPY), exist_ok=True)
    shutil.copy(zip_path, DRIVE_COPY)

    print(f'\n{len(recordings)} of {len(SAMPLE_IDS)} demo recordings exported '
          f'({os.path.getsize(zip_path) / 1e6:.1f} MB zipped)')
    for p in sorted({sid.rsplit('_p', 1)[1] for sid in recordings}):
        v = [r['typical'] for sid, r in recordings.items() if sid.endswith(f'_p{p}')]
        print(f'  participant {p}: {len(v)} recordings, typical amplitude {np.median(v):.3g} {UNIT}')
    if missing:
        print(f'  not in the file, so the site simulates them: {", ".join(missing)}')
    if UNIT == 'SD' and not 0.05 < typical < 5:
        print(f'  !! a typical amplitude of {typical:.3g} does not look standardized: check UNIT above')
    print(f'Saved to {DRIVE_COPY}.\nUnzip it into web/public/ (you get web/public/eeg/index.json), '
          f'then commit web/public/eeg/ and deploy.')
    try:
        from google.colab import files
        files.download(zip_path)
    except Exception as err:                       # not in Colab, or the browser blocked it
        print(f'The download did not start ({err}); use the copy on Drive.')


export()
