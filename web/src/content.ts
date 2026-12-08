// The page follows the printed poster word for word, section by section. Change the poster
// and this file together, so the two never drift apart. "[1]" and "[2]" become links to the
// references.

export const POSTER = {
  title: "EEG Brain Signals to Images Using Stable Diffusion",
  /** Where the title breaks on wide screens, as on the poster. */
  titleLines: ["EEG Brain Signals to Images", "Using Stable Diffusion"],
  college: "College of Computer and Information Sciences",
  university: "Imam Mohammad bin Saud Islamic University",
  supervisor: "Dr. Alaa Eldeen Ahmed",
}

export const TEAM = [
  {
    name: "Khalid Al Dosari",
    linkedin: "https://www.linkedin.com/in/khalid-al-dosari",
  },
  {
    name: "Muhannad Alhumaidi",
    linkedin: "https://www.linkedin.com/in/muhannad-alhumaidhi-a617b4309",
  },
]

/** The address the poster's QR code opens. */
export const SITE_URL = "https://thaheen.khalid-ai.dev"

/** The full report and the poster, as PDFs in public/ (Thaheen_Report.pdf, Thaheen_Poster.pdf).
 *  The page's QR code opens the report. */
export const REPORT_URL = `${SITE_URL}/Thaheen_Report.pdf`
export const POSTER_URL = `${SITE_URL}/Thaheen_Poster.pdf`

/** Files in public/brand/. */
export const brandUrl = (file: string) =>
  `${import.meta.env.BASE_URL}brand/${file}`

export const INTRODUCTION =
  "When you look at something, your brain gives off tiny electrical signals that sensors on the scalp can record (EEG). Our model turns them into an image of it."

export const PROBLEM =
  "The best brain-to-image systems need a 128-sensor research cap. It costs tens of thousands of dollars, so it is found almost only in research labs and few people can use it."

export const OBJECTIVES = [
  "Rebuild DreamDiffusion [1], a leading brain-to-image model.",
  "Retrain it to use far fewer sensors.",
  "Test how often its images are right.",
]

export const PIPELINE = {
  steps: [
    "EEG headset",
    "Person wearing it",
    "Brain signal",
    "Our model",
    "Generated image",
  ],
  /** The poster's example: a generated image from the demo samples. */
  sample: "n02389026_3269_p2",
  caption: "they viewed a horse",
}

export const DREAMDIFFUSION = [
  {
    title: "Learn brain signals",
    subtitle: "Masked signal pre-training",
    caption:
      "Parts of many EEG recordings are hidden; the encoder learns to fill them in.",
  },
  {
    title: "Generate the image",
    subtitle: "Fine-tuning with Stable Diffusion and CLIP",
    caption:
      "The encoder feeds two projections: one steers Stable Diffusion through cross-attention as it turns noise into an image; the other is matched to CLIP during training only.",
  },
]

export const METHODOLOGY =
  "Like DreamDiffusion, we train on ImageNet-EEG [2], where 6 people viewed 2,000 photos of 40 objects. We then retrain using only 20 of its 128 sensors."

// 50-way top-1 accuracy, as in the full report (Table 5.1): each recording scored as the mean
// over 5 generated images, checkpoint chosen on validation. 37.3% is model A128 (all 128
// channels) on participant 2's 163 test recordings; 14.2% is model B (20 posterior channels)
// on both test participants' 327 recordings. For the same 327 recordings A128 scores 33.4%;
// for participant 2 alone B scores 16.8%. DreamDiffusion's 32.3% is its no-pretraining
// variant: subject 4, best of 5 images, checkpoint chosen on the test set (report, Table 5.2).
export const RESULTS = {
  legend: { ours: "Ours", theirs: "DreamDiffusion, comparable setup" },
  headline: [
    { who: "Ours", value: 37.3 },
    { who: "DreamDiffusion", value: 32.3 },
  ],
  groups: [
    {
      label: "128 sensors accuracy",
      rows: [
        { who: "Ours", value: 37.3 },
        { who: "DreamDiffusion", value: 32.3 },
      ],
    },
    {
      label: "20 sensors",
      rows: [
        { who: "Ours", value: 14.2 },
        { who: "DreamDiffusion", value: null },
      ],
    },
  ],
  notReported: "Not reported",
  /** 1 in 50: the chance of picking the right photo out of 50 by guessing. */
  guessing: { who: "Guessing", value: 2 },
}

export const CONCLUSION =
  "We cut the sensors by 84%, from 128 to 20, and the model still picks the right object 7 times more often than guessing. With all 128 sensors, it reaches 37.3% accuracy, nearly 19 times better than guessing."

export const FUTURE_WORK =
  "Our next objective is to raise the 20-sensor accuracy, then test the model on a real low-cost headset and on new people without retraining."

export const REFERENCES = [
  "Y. Bai et al., “DreamDiffusion: Generating high-quality images from brain EEG signals,” arXiv:2306.16934, 2023.",
  "C. Spampinato et al., “Deep learning human mind for automated visual classification,” in Proc. CVPR, 2017.",
]
