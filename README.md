# Portfolio Site

A minimal one-page portfolio site. Plain HTML/CSS, no build step, no dependencies — just open `index.html` in a browser, or host it anywhere static (GitHub Pages, Netlify, Vercel).

## What to replace before sending this to anyone

All of these are marked in `index.html` with HTML comments (`<!-- ... -->`) right above where they appear.

1. **Your name** — `<h1>Your Name</h1>` in the hero section.
2. **Your photo** — currently a dashed-border placeholder circle (`.photo-placeholder`). To swap it in:
   - Drop your photo in `assets/` (e.g. `assets/photo.jpg`)
   - Replace the `<div class="photo-placeholder">...</div>` block with:
     ```html
     <img src="assets/photo.jpg" alt="Your Name" class="photo" />
     ```
   - The `.photo` CSS class is already set up to crop it into a matching circle.
3. **Your bio** — the italicized placeholder paragraph in the `#about` section. Replace with 2–4 real sentences in your own voice.
4. **Contact email** — `mailto:your@email.com` in the footer.
5. **Social links (optional)** — YouTube/Instagram links in the footer are commented out. Uncomment and fill in the ones you want, delete the rest.

## What's already finished

The **"What I Deliver"** section is real, written copy — not a placeholder — pitching your specialty (turning long-form content into short-form reels/clips). Edit it if you want to adjust tone, but it doesn't need to be replaced.

## Local preview

Just open `index.html` in a browser. No server or build step needed.

## Publishing to GitHub Pages (once you're ready)

1. Create a new repo on GitHub and push this project to it (see below).
2. In the repo settings, go to **Pages** → set source to the `main` branch, root folder.
3. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Pushing this repo to GitHub

This folder is already a git repo with an initial commit. To push it:

```bash
gh repo create portfolio-site --public --source=. --remote=origin --push
```

Or manually:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```
