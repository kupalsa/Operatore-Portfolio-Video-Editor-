# Portfolio Site

A minimal one-page portfolio site, in Hebrew (RTL). Plain HTML/CSS, no build step — just open `index.html` in a browser, or host it anywhere static (GitHub Pages, Netlify, Vercel). The only external dependency is the Heebo font, loaded from Google Fonts via a `<link>` in `index.html` (needed for the bold Hebrew display type in headings).

## Client intake form (`intake.html`)

A separate, standalone page — not linked from the main site's nav — for sending directly to prospective clients. It's a short questionnaire (contact info, IG/YouTube links, editing type, source material type, desired output cadence, extras, notes). There's no backend: on submit, the answers are compiled into a message and the client is sent to WhatsApp with it pre-filled, ready to send to Nik's number (set in the `WHATSAPP_NUMBER` constant near the bottom of `intake.html`). Nothing is stored anywhere — each submission just arrives as a WhatsApp message, the same way client conversations already happen.

## What to replace before sending this to anyone

All of these are marked in `index.html` with HTML comments (`<!-- ... -->`) right above where they appear. All copy is in Hebrew; placeholder markers use Hebrew brackets like `[שם]` (name) so they stay legible while you edit.

1. **Hero title** — "עורך תוכן" (Content Editor) and "מומחה לתוכן קצר" (Short-Form Content Specialist) in the hero (`.hero-text`). This is stylistic title-card text, not your name — edit or replace with your own line.
2. **Experience stats** — the `[XX+]` (videos edited) and `[XXM+]` (views generated) placeholders under "ניסיון" in `#about`. Fill in with real numbers when you have them.
3. **Recent Edits thumbnails ("עבודות אחרונות")** — the first tile in `#work` (`.thumb-grid`) is a real clip; the other five are still placeholder tiles. Once you have more edits to show, replace a tile following the video pattern (see the comment above the grid in `index.html`) or a linked image:
   ```html
   <a class="thumb" href="[link to reel]"><img src="assets/reel-02.jpg" alt="[כותרת הרילס]" /></a>
   ```
4. **Pricing ("תמחור")** — all three cards in `#pricing` (בסיסי / סטנדרט / פרו — Starter / Standard / Pro): prices, line items, and the note under each card are placeholders. Delete the "הכי פופולרי" (Most Popular) tag on Standard if you don't want to highlight a tier.
5. **Reviews ("המלצות")** — all three cards in `#reviews`: client names (`[שם הלקוח]`), quotes, and avatars are placeholders. Delete a card if you only have one or two real testimonials.
6. **Contact email** — `mailto:your@email.com` in the footer.
7. **Social links (optional)** — Instagram/TikTok/YouTube links in the footer are commented out. Uncomment and fill in the ones you want, delete the rest.

## What's already finished

- **Name and bio** — the About section (`#about`) has your real name and bio filled in, in your own voice.
- **Photo** — `assets/photo.jpg` is your real photo, wired into all three spots: the hero (`.photo`), About (`.about-photo`), and footer (`.footer-photo`).
- **Software skills** — the badge list is set to your actual toolkit: Premiere Pro, After Effects, CapCut.
- **First reel** — the first tile in the "עבודות אחרונות" grid is a real edited clip (`assets/reel-01.mp4`, re-encoded from your original for web delivery, with a poster frame at `assets/reel-01-poster.jpg`). It uses `preload="metadata"` so it doesn't download the full video until someone presses play.
- **"מה אני מספק" (What I Deliver)** in `#work` is real, written Hebrew copy pitching your specialty (turning long-form content into short-form reels/clips).

Edit any of these if you want to adjust tone or wording, but none of them need to be replaced. Education and Languages sections (which the earlier draft had) were removed at your request — the About section now only has About Me, Software Skills, and Experience.

## RTL / Hebrew notes

- `<html lang="he" dir="rtl">` drives the whole layout — text alignment and the two-column grids (hero, About) mirror automatically because of this, so you generally shouldn't need to touch layout CSS just because you're editing Hebrew text.
- The contact email link is forced to `direction: ltr` (see `.contact-link` in `styles.css`) so the address itself doesn't get visually reordered.
- If you ever add more Latin/English strings inline with Hebrew text (a URL, a brand name), you generally don't need to do anything special — the browser's bidi algorithm handles it — but wrap it in a `<bdi>` tag if it ever displays in the wrong order.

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
