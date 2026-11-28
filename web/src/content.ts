// The text you are most likely to edit lives in this file.
import type { BrandIcon } from "@/lib/brand-icons"

export const PROJECT = {
  name: "Thaheen",
  arabicName: "ذهين",
  attribution:
    "Imam Mohammad bin Saud Islamic University, College of Computer and Information Sciences",
  supervisor: "Dr. Alaa Eldeen Ahmed",
  tagline: "Turning brain signals back into pictures",
  description:
    "People looked at photos while their brain activity was recorded with EEG. Our model reads one of those recordings and generates a new image, trying to show what the person saw.",
}

export const TEAM = [
  {
    name: "Khalid Al Dosari",
    id: "443018297",
    linkedin: "https://www.linkedin.com/in/khalid-al-dosari",
  },
  {
    name: "Muhannad Alhumaidhi",
    id: "444000432",
    linkedin: "https://www.linkedin.com/in/muhannad-alhumaidhi-a617b4309",
  },
]

/** Files in public/brand/. */
export const brandUrl = (file: string) =>
  `${import.meta.env.BASE_URL}brand/${file}`

// The "Built on" row of the first card.
export const BUILT_ON = [
  { kind: "Dataset", name: "ImageNet-EEG", source: "Spampinato et al., 2017" },
  { kind: "Approach", name: "DreamDiffusion", source: "Bai et al., 2023" },
  { kind: "Image model", name: "Stable Diffusion 1.5", source: "Rombach et al., 2022" },
]

// Model A128 (our best of A128, B and C) on its best test participant: participant 2, all 163
// held-out recordings, 50 sampling steps; from summary.csv. Both test participants together
// (327 recordings) score 33.8%, 31.5% and 0.583, and participant 4 alone 32.0%, 29.3% and 0.577.
// The 58 curated demo samples alone score 99.2%, 100% and 0.739.
export const RESULTS = [
  {
    label: "50-way accuracy",
    value: "35.5%",
    percent: 35.5,
    chance: 2,
    note: "How often an image classifier matches the generated image to the real one among 50 object types.",
  },
  {
    label: "40-class accuracy",
    value: "33.7%",
    percent: 33.7,
    chance: 2.5,
    note: "How often the classifier picks the right one of the dataset's 40 categories.",
  },
  {
    label: "CLIP similarity",
    value: "0.588",
    note: "How close the generated and real images are in CLIP's feature space. Higher is closer.",
  },
]

export const RESULTS_CAVEAT =
  "Scored on all 163 held-out test recordings of participant 2, one image each, not on the hand-picked examples above. Across both test participants (327 recordings) the scores are 33.8%, 31.5% and 0.583. Test recordings were never used in training; the photos themselves were seen in training, paired with other participants' recordings."

// The tech stack card. Each `icon` names a mark in src/lib/brand-icons.ts.
export const STACK: {
  group: string
  tools: { name: string; role: string; icon: BrandIcon }[]
}[] = [
  {
    group: "Model",
    tools: [
      { name: "Python", role: "Language", icon: "python" },
      { name: "PyTorch", role: "Training", icon: "pytorch" },
      { name: "Hugging Face", role: "Diffusers", icon: "huggingface" },
      { name: "NVIDIA", role: "RTX PRO 6000 GPU", icon: "nvidia" },
      { name: "Google Colab", role: "Notebooks", icon: "googlecolab" },
      { name: "NumPy", role: "Data and scoring", icon: "numpy" },
    ],
  },
  {
    group: "Website",
    tools: [
      { name: "React", role: "Interface", icon: "react" },
      { name: "TypeScript", role: "Language", icon: "typescript" },
      { name: "Vite", role: "Build", icon: "vite" },
      { name: "Tailwind CSS", role: "Styling", icon: "tailwindcss" },
      { name: "shadcn/ui", role: "Components", icon: "shadcnui" },
      { name: "Cloudflare", role: "Hosting", icon: "cloudflare" },
    ],
  },
]

export const PRETRAINED =
  "Stable Diffusion 1.5 draws the images. CLIP ViT-L/14 guides the EEG encoder during training and measures similarity, and a ViT-H/14 classifier is used only for scoring."
