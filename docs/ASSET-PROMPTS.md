# Asset prompts (ChatGPT image generation)

The app already has a built-in logo and works without these assets. Each asset below is an optional upgrade, and each one says where its file goes.

**Brand to keep consistent across all prompts:** teal `#0E7C70` (light teal `#1BB39F`, soft mint `#E3F4F1`), warm amber accent `#F5A524`, ink `#0B1B1A`. The style is flat and minimal, rounded, friendly, and modern Indian health-tech: calm, not clinical.

---

## 1. App logo / icon (1 image)

> Design a minimal flat app icon for "SahiDoctor", a voice-first app that helps people in India find the right doctor by speaking. Concept: a rounded white speech bubble containing a simple medical plus sign, so "you speak, we find the doctor". Background: a smooth diagonal gradient from #1BB39F (top-left) to #0A5C54 (bottom-right), full-bleed square with no rounded corners (the OS rounds it). The plus sign is teal #0E7C70 with softly rounded ends. Optional: three tiny sound-wave arcs coming out of the bubble's tail in white at 60% opacity. No text, no stethoscope, no heart, no shadows, no 3D, no gradients inside the bubble. Keep the shapes geometric with generous padding (the bubble fills about 60% of the canvas). 1024×1024 PNG.

**Save as** `public/icon-512.png` (resize to 512) and `public/icon-192.png` (resize to 192).

---

## 2. Specialty icon set (18 icons, generate one at a time)

Paste this **style block** first, then one line from the list below, each time:

> Style: a single flat vector icon on a fully transparent background, 512×512 PNG. Minimal, friendly, rounded line-and-fill style like modern health apps: 2–3 colours max, using teal #0E7C70, light teal #1BB39F and one warm accent (amber #F5A524 or coral #FF7A6B). Thick rounded strokes, no outlines in black, no text, no shadows, no gradients, no realistic detail, no people's faces. Centered, with about 15% padding. All icons in this set must look like the same family.
>
> Icon: **{subject}**

| File name (`public/specialties/…`) | {subject} |
|---|---|
| `general-physician.png` | a stethoscope forming a gentle loop |
| `gastroenterologist.png` | a simple stomach shape with a small soothing wave |
| `ent-specialist.png` | an ear with small sound-wave arcs |
| `dermatologist.png` | a smooth skin patch with a small sparkle |
| `orthopedist.png` | a single bone, slightly tilted |
| `cardiologist.png` | a heart with a small pulse line across it |
| `pulmonologist.png` | a pair of lungs |
| `neurologist.png` | a simple brain with a tiny lightning spark |
| `ophthalmologist.png` | an eye with a round iris |
| `urologist.png` | a kidney-bean shape with a water droplet |
| `gynecologist.png` | the female symbol with a small heart |
| `psychiatrist.png` | a head silhouette (no face) with a small calm leaf inside |
| `dentist.png` | a cute tooth with a small sparkle |
| `pediatrician.png` | a baby rattle or a small teddy bear |
| `veterinarian.png` | a paw print beside a small cow head (simple, front-facing) |
| `endocrinologist.png` | a blood-drop with a small glucose-meter / thyroid butterfly shape |
| `general-surgeon.png` | a scalpel crossed with a small bandage |
| `physiotherapist.png` | a bending figure made of simple rounded shapes (no face) |

**Then** set `customSpecialtyIcons: true` in [`src/lib/assets.ts`](../src/lib/assets.ts). The app uses these icons everywhere the emoji tiles appear: the result card, the directory chips, and the doctor avatars' tints.

---

## 3. Share preview image (for the live link on WhatsApp)

> Create a clean 1200×630 social preview image for "SahiDoctor". Left half: the app icon (a white speech bubble with a teal medical plus on a teal gradient rounded square) and, beneath it, the words "SahiDoctor" in a bold modern sans-serif, dark ink #0B1B1A, with the tagline "Speak your problem. Find the right doctor." in a lighter weight. Right half: a minimal flat illustration of a phone showing a big round teal microphone button, with small floating speech bubbles in different Indian scripts (हिंदी, தமிழ், বাংলা, తెలుగు) around it. Background: soft mint #E3F4F1 with a very subtle grain-free gradient. Flat vector style, no photos, no people's faces, lots of white space.

**Save as** `public/og.png`. Tell me when it's in and I'll wire up the `og:image` meta tag.

---

## Tips for consistent results
- Generate the icons in **one chat** and say *"same style as the previous icon"* each time.
- If a background comes out white instead of transparent, ask: *"same image, transparent background, PNG"*.
- Keep the files square. The app handles sizing.
