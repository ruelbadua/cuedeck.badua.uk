# Ruel Guieb Badua — Portfolio

Static website: `index.html`, `js/logos.js` (technology logos) and `img/` (CueDeck screenshots). No build step: open it in a browser, or upload it to any static host
(GitHub Pages, Netlify, Vercel, Cloudflare Pages, Firebase Hosting).

## Design plan
- **Concept:** the site runs like a CueDeck service. The hero shows the CueDeck operator window (run sheet, live
  audience screen, next slide, stage display with chords) cueing through a sample service by itself.
- **Brand:** CueDeck colours: navy stage `#0f141c`, tile blue `#1768b4`, cue orange `#e0742f`. Type: Poppins + Inter.
- **Sections:** Hero → Work (CueDeck featured + project cards) → Skills (filterable) → About + "How I work"
  → Timeline → Contact (form opens the visitor's email app) → Footer.
- **Quality:** responsive to 360px, light and dark mode, keyboard focus states, reduced-motion support, sticky nav
  with active-section highlight.

## Editing your content
All content you'll change is in one block near the bottom of `index.html`, between
`EDIT YOUR CONTENT HERE` and `END OF CONTENT`:

| What | Where |
|---|---|
| Your email, GitHub/LinkedIn/Facebook links, CueDeck link | `CONFIG` |
| Project cards (status, title, text, tags, **Visit Website URL**, icon) | `GROUPS` — leave the URL '' to show "Request a demo" instead |
| Skills and their category | `SKILLS` |
| Jobs and dates | `TIMELINE` |

## Screenshots
CueDeck screenshots live in `img/` and are listed in the `SHOTS` array (file, title, caption).
To add one: save it in `img/` (WebP or PNG, about 1600px wide) and add a row to `SHOTS`.

## Run it in VS Code
1. Unzip and open the `ruel-portfolio` folder in VS Code (File › Open Folder).
2. Install the **Live Server** extension, right-click `index.html` › **Open with Live Server**.
   (Double-clicking `index.html` also works.)

## Put it on GitHub (and GitHub Pages)
```bash
git init
git add .
git commit -m "Portfolio website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```
Then on GitHub: Settings › Pages › Source: *Deploy from a branch* › `main` / root.
Your site appears at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

## Logo
The RBG monogram (Ruel Guieb Badua): a G drawn as a circle with a lowercase r and b inside.
Colours: the G is `#1E88D9`; the r and b blend `#1D4ED8` → `#0891B2` → `#10B981`. Files in `brand/`:
`logo-mark.svg` (main), `logo-circle-*.svg` (on a white or navy circle), `logo-lockup-*.svg` (mark + name),
`logo-mono-*.svg` (one colour), `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `logo-512.png`,
`og-image.png` (link previews), `brand-sheet.png` (guide).
