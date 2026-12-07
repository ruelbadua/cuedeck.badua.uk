# CueDeck website

The marketing site for **CueDeck**, offline worship presentation software for churches.

Plain HTML, CSS and JavaScript. No build step and no dependencies, so it runs on GitHub Pages, Netlify, Vercel, Cloudflare Pages or any static host.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home: hero with a live product mock, modules, stage and remote, streaming, pricing, FAQ |
| `features.html` | Full feature list by module, with Pro/Studio marks and a plan comparison table |
| `download.html` | Windows download, setup steps, requirements and licence activation |
| `404.html` | Not-found page (GitHub Pages uses it automatically) |

## Structure

```
css/styles.css        All styles. Brand colours are CSS variables at the top.
js/main.js            Navigation, scroll reveals, tabs, the self-playing hero demo.
assets/brand/         Logos and app icon from the CueDeck brand kit, plus og-image.png
assets/favicon/       Favicons and app icons
site.webmanifest      Web app manifest
.nojekyll             Tells GitHub Pages to serve files as they are
```

## Things you may want to change

All in **`js/main.js`**, in the `SITE` block at the top:

- `downloadUrl`: where every Download button goes. Now the latest release of `ruelbadua/cuedeck-releases`.
- `releasesUrl`: the All releases / Release notes link.
- `emailUser` and `emailDomain`: the address the Buy and Contact buttons open an e-mail to.

Prices, plan features and FAQ text are plain HTML in `index.html` (`#pricing`, `#faq`) and in the comparison table in `features.html`.

## Brand

| Name | Hex |
|---|---|
| Cue Blue | `#1e88d9` |
| Sky | `#3aa0ee` |
| Deep Blue | `#1768b4` |
| Ink Navy | `#0b2545` |
| Cue Orange | `#f08a4b` |
| App Night | `#0f141c` |
| Mist | `#a9bbd0` |

Headings use Poppins (the wordmark typeface). Body text uses Inter (the app's UI typeface). Both load from Google Fonts.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

## Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings › Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`.
3. To use your own domain, add it under **Custom domain**. GitHub creates a `CNAME` file for you.

For the best link previews on social media, change the `og:image` tag in each page's `<head>` to the full address once the site is live, for example `https://cuedeck.app/assets/brand/og-image.png`.
