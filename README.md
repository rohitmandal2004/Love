# A Letter Written With All My Heart

A romantic, vintage-inspired, interactive digital love letter built with React, Vite, Tailwind CSS, Framer Motion, and Lucide React.

## Customizing the Letter

All text, names, signature, and typing speed live in a single configuration file:

- [`src/config/letterConfig.ts`](src/config/letterConfig.ts)

Edit `recipientName`, `senderName`, `paragraphs`, `signature`, or `typewriterSpeedMs` to personalize the experience.

## Running Locally

```bash
cd love-letter
npm install
npm run dev
```

Open the local URL printed in your terminal (typically `http://localhost:5173`).

## Building for Production

```bash
npm run build
npm run preview
```

## Deploying to Vercel

1. Push this project to a GitHub repository (or install the Vercel CLI with `npm i -g vercel`).
2. **Via Vercel Dashboard:**
   - Import your repository at [vercel.com/new](https://vercel.com/new).
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Click **Deploy**.
3. **Via Vercel CLI:**
   ```bash
   vercel
   ```
   Follow the prompts to deploy directly to a live URL.
