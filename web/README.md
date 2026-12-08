# Demo site

A static, single-page demo of the EEG-to-image project (Vite, React, Tailwind, shadcn).
No model runs in the browser: the demo replays images generated ahead of time.

```bash
npm install
npm run dev       # local preview while editing
npm run build     # static site in dist/, ready for any static host
npm run deploy    # build and publish to Cloudflare Workers
```

Deploying uses Wrangler and the settings in `wrangler.jsonc`: the Worker `thaheen`, served
on the custom domain `thaheen.khalid-ai.dev`. Run `npx wrangler login` once on a new
machine.

## What to edit

- `src/content.ts`: the printed poster's text, word for word and in its order (title, team,
  supervisor, every panel, the results and the references), plus the LinkedIn links and
  the report link. The page mirrors the poster row by row, so change the two together.
- `src/lib/eeg.ts` and `src/lib/recordings.ts`: ImageNet-EEG's 128-sensor layout, and the
  recording the demo's EEG viewer draws for each sample: the recorded trial from
  `public/eeg/` where the site has it, otherwise a simulated one, the same on every visit.
  The note under the trace says which.
- `public/eeg/`: the recorded trials, written by `export_demo_eeg.py` at the repository's
  root. Paste it into a Colab cell and run it; it reads `eeg_5_95_std.pth` from your Drive
  and downloads `eeg.zip`. Unzip that into `public/` and commit `public/eeg/`. Without the
  folder the demo shows simulated traces.
- `src/lib/brand-icons.ts`: the LinkedIn mark in the footer.
- `public/brand/`: the Thaheen logo (`thaheen-logo.svg`, a white version for dark
  backgrounds, and a transparent 3000 px `thaheen-logo.png` for slides), the Arabic-only
  mark, the Thaheen banner (`thaheen-hero.svg`, rendered to `thaheen-poster.png` at
  2400 x 1200), the college logo (`ccis-logo-white.webp` has white lettering for the navy
  title band) and `report-qr.svg`, the full report's QR code with its quiet zone, for the
  printed poster. Both lines of the logo are Thmanyah Serif Display Black converted to
  outlines; the Arabic uses the font's `ss01` feature for the large swash ن.
- `public/og.jpg`: the link-preview image at 1200 x 600: EEG signals from the whole left edge
  funnel into a network, and a graphic (a pixel sun setting over mountains) emerges from
  diffusion noise across the right; the poster header's text is centred over it, with the
  college logo top right. When it changes, bump the `?v=` on `og:image` in `index.html` so
  WhatsApp and others fetch it again.
- `public/Thaheen_Poster.pdf` and `public/Thaheen_Report.pdf`: the poster and the full
  report, linked from the card beside the pipeline (`REPORT_URL` and `POSTER_URL` in
  `src/content.ts`). The QR code on that card opens the report.
- `src/data/samples.json` and `public/samples/`: the curated pairs the demo's Run pipeline
  button picks from at random, without repeats until every pair has been shown.

## About the samples

50 pairs from model A128 on test recordings (50 sampling steps, guidance 3), chosen from
those the classifier got right and then checked by eye. Pairs with visible artefacts,
recognisable people or weapons were left out. Each photo appears once: where both test
participants' recordings of a photo worked, the image closer to the photo in CLIP
similarity was kept. They are successes, not typical output. The
Results card shows the poster's test-set scores instead, as in the full report (50-way
top-1 accuracy, each recording scored as the mean over 5 generated images): 37.3% for the
128-sensor model on participant 2's 163 test recordings, and 14.2% for the 20-sensor model
on both test participants' 327 recordings. On those 327 recordings the 128-sensor model
scores 33.4%; on participant 2 alone the 20-sensor model scores 16.8%.

The photos are from ImageNet and the recordings from ImageNet-EEG (Spampinato et al.,
2017). Check their terms before publishing the site.
