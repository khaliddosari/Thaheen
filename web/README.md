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

- `src/content.ts`: project name, attribution, supervisor, team, LinkedIn links, metrics,
  and the tools listed in the tech stack card.
- `src/lib/brand-icons.ts`: the tool logos in that card, taken from Simple Icons (CC0).
- `public/brand/`: the Thaheen logo (`thaheen-logo.svg`, a white version for dark
  backgrounds, and a transparent 3000 px `thaheen-logo.png` for slides), the Arabic-only
  mark, the poster (`thaheen-poster.png`, 2400 x 1200, and `thaheen-hero.svg`, the same
  design as a vector, shown at the top of the first card) and the college logo. Both lines of
  the logo are Thmanyah Serif Display Black converted to outlines; the Arabic uses the
  font's `ss01` feature for the large swash ن.
- `public/og.jpg`: the poster at 1200 x 600, shown in link previews. When it changes, bump
  the `?v=` on `og:image` in `index.html` so WhatsApp and others fetch it again.
- `src/data/samples.json` and `public/samples/`: the curated pairs the demo picks from.
  Each entry has a `group` that matches one of the input buttons in
  `src/components/demo-card.tsx`.

## About the samples

58 pairs from model A128 on test recordings (50 sampling steps, guidance 3), chosen from
those the classifier got right and then checked by eye. Pairs with visible artefacts,
recognisable people or weapons were left out. They are successes, not typical output. The
metrics card shows test-set scores instead: the best test participant (participant 2:
50-way 35.5%, 40-class 33.7%, CLIP 0.588), with both participants together (33.8%, 31.5%,
0.583) in its note.

The photos are from ImageNet and the recordings from ImageNet-EEG (Spampinato et al.,
2017). Check their terms before publishing the site.
