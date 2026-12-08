<p align="center">
  <img src="web/public/og.jpg" alt="EEG Brain Signals to Images Using Stable Diffusion, by Khalid Al Dosari and Muhannad Alhumaidi, supervised by Dr. Alaa Eldeen Ahmed, over EEG signals flowing through a network into an image that emerges from noise" width="100%">
</p>

# Thaheen · ذهين

**EEG to image reconstruction.** People looked at photos while their brain activity was
recorded with EEG. Thaheen reads one of those recordings and generates a new image with
Stable Diffusion, trying to show what the person saw. The model is given the EEG and
random noise, never the photo.

**Live demo: [thaheen.khalid-ai.dev](https://thaheen.khalid-ai.dev)** ·
[Poster (PDF)](https://thaheen.khalid-ai.dev/Thaheen_Poster.pdf) ·
[Full report (PDF)](https://thaheen.khalid-ai.dev/Thaheen_Report.pdf)

|                 |                                                                                         |
| --------------- | --------------------------------------------------------------------------------------- |
| **Team**        | Khalid Al Dosari · Muhannad Alhumaidhi                                                  |
| **Supervisor**  | Dr. Alaa Eldeen Ahmed                                                                   |
| **Institution** | College of Computer and Information Sciences, Imam Mohammad bin Saud Islamic University |

## How it works

1. **Record.** In ImageNet-EEG, 6 participants looked at photos from 40 ImageNet categories
   while 128-channel EEG was recorded. We use the signal from 20 to 460 ms after each photo
   appears.
2. **Encode.** A transformer encoder turns that window into 77 tokens, the same shape as an
   encoded text prompt.
3. **Generate.** Stable Diffusion 1.5 starts from noise and is guided by those tokens in place
   of text, through its cross-attention layers.
4. **Train.** Alongside the usual diffusion loss, a CLIP term pulls each EEG embedding towards
   the CLIP embedding of the photo the person saw. This term is used during training only.
   The encoder, the new conditioning layers and Stable Diffusion's cross-attention are
   trained; the rest of Stable Diffusion stays frozen.

The approach follows DreamDiffusion (Bai et al., 2023).

## Results

We trained three models that differ only in which EEG channels they read, chose each
checkpoint on the validation set, and scored them on the held-out test set: 327 recordings
from participants 2 and 4. Every recording gets 5 generated images (DDIM, 50 steps); each
score is the mean over those 5 images, then over recordings. These are the figures in the
[full report](https://thaheen.khalid-ai.dev/Thaheen_Report.pdf) (Table 5.1).

| Model    | EEG channels                       | 50-way    | Best of 5 | 40-class  | 2-way     | Participant 2 | Participant 4 |
| -------- | ---------------------------------- | --------- | --------- | --------- | --------- | ------------- | ------------- |
| **A128** | all 128                            | **33.4%** | **34.9%** | **31.5%** | **67.7%** | **37.3%**     | **29.6%**     |
| B        | 20 over the visual cortex          | 14.2%     | 16.8%     | 12.9%     | 58.3%     | 16.8%         | 11.6%         |
| C        | 20, placed like a consumer headset | 10%       | 10.0%     | 8.1%      | 55.9%     | 7.9%          | 11.1%         |
| Chance   |                                    | 2%        | 2%        | 2.5%      | 50%       | 2%            | 2%            |

The poster and the demo site show 37.3% (A128 on participant 2) and 14.2% (B on both
participants).

- **50-way accuracy** (the DreamDiffusion and MinD-Vis metric): an ImageNet ViT-H/14
  classifier must favour the real photo's class over 49 random other classes when shown
  the generated image. Participant columns use this metric.
- **Best of 5**: the 50-way score of the best of the 5 images, as DreamDiffusion reports it.
- **40-class accuracy**: the same classifier, limited to the dataset's 40 categories, picks
  the right one.
- **2-way**: in CLIP space, the generated image is closer to its own real photo than to
  another real photo.

Plain CLIP similarity is not reported: it is inflated by what all CLIP image embeddings
share, so it barely separates good images from bad ones (see the report, Section 3.2.5).

**What "held out" means here.** No test recording was ever used in training. The test
*photos*, however, were all seen in training, paired with other participants' recordings:
the validation and test trials of the participants we do not test on were added to the
training set. For reference, DreamDiffusion reports 45.8% 50-way accuracy for one
participant, with the checkpoint chosen on the test set and the best of 5 samples per
recording.

The 50 examples in the site's demo, one per photo, are hand-picked successes from the A128
test set, not typical output.

## Repository

| Path                               | What it is                                                                                                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pretraining (1).ipynb`            | Masked signal pretraining of EEG encoders on THINGS-EEG2, DreamDiffusion-style, for three channel layouts. This was an experiment: the models in the results table train their encoder from scratch. |
| `finetuning_imagenet_v3 (1).ipynb` | Trains the encoder with Stable Diffusion on ImageNet-EEG, picks the checkpoint and guidance on validation, then scores the test set. Every setting is listed in its control panel.            |
| `generate_images.ipynb`            | Packages a trained run into a single file, then generates and scores images from it for any split, class or participant.                                                                     |
| `export_demo_eeg.py`               | A Colab cell that exports the recorded EEG behind the demo's 50 samples into `web/public/eeg/`, so the site's EEG viewer shows the real trials instead of simulated ones.                     |
| `web/`                             | The demo site. See [`web/README.md`](web/README.md).                                                                                                                                             |

The archives of generated images (`*_train-val-test_train5_guidance3_steps50.zip`) are
kept out of git because of their size.

## Running the notebooks

The notebooks run on Google Colab with a GPU (ours were run on an NVIDIA RTX PRO 6000) and
keep their data and results on Google Drive under `MyDrive/eeg2img/`.

- **ImageNet-EEG**: put `eeg_5_95_std.pth` from the
  [dataset authors](https://tinyurl.com/eeg-visual-classification) anywhere in your Drive.
  The photo archive downloads automatically.
- **Pretrained models**: Stable Diffusion 1.5, CLIP and the ImageNet classifier download
  themselves.
- **Pretraining** also expects preprocessed THINGS-EEG2 data, made by a preprocessing step
  that is not part of this repository.

Each notebook starts with a control panel. Run it once with `MODE = 'smoke'` (a few minutes,
tiny models, results mean nothing) before `MODE = 'full'`. Interrupted runs resume where they
stopped.

## The website

A static React site that replays images generated ahead of time; no model runs in the
browser. It is deployed to Cloudflare Workers.

```bash
cd web
npm install
npm run dev      # local preview
npm run deploy   # build and publish to thaheen.khalid-ai.dev
```

## References

- Spampinato et al. (2017). *Deep Learning Human Mind for Automated Visual Classification.*
  CVPR. The ImageNet-EEG dataset.
- Bai et al. (2023). *DreamDiffusion: Generating High-Quality Images from Brain EEG Signals.*
- Rombach et al. (2022). *High-Resolution Image Synthesis with Latent Diffusion Models.*
  CVPR. Stable Diffusion.
- Radford et al. (2021). *Learning Transferable Visual Models From Natural Language
  Supervision.* ICML. CLIP.
- Gifford et al. (2022). *A large and rich EEG dataset for modeling human visual object
  recognition.* NeuroImage. THINGS-EEG2.

The photos come from ImageNet and the recordings from ImageNet-EEG; both remain under
their owners' terms.
