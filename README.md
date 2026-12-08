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

- `downloadUrl` and `releasesApi`: the Download button looks at the releases of `ruelbadua/cuedeck-releases` and takes the highest version number that has a `.exe` attached (pre-releases count, drafts don't) and downloads that file directly. If the visitor clicks before the lookup finishes, the button waits for it (up to 8 seconds). Only when no installer can be found does it open the releases page. **Every release must have the Windows `.exe` uploaded under Assets.**
- `stableExe` (optional): a download link that never changes, used when GitHub's API can't be reached (it allows 60 look-ups an hour per visitor). It needs the installer to have the same file name in every release: set `artifactName: CueDeck-Setup.${ext}` under `nsis:` in the app's `electron-builder.yml`, then use `https://github.com/ruelbadua/cuedeck-releases/releases/latest/download/CueDeck-Setup.exe`.
- `releasesUrl`: the All releases / Release notes link.
- `emailUser` and `emailDomain`: the address the Buy and Contact buttons open an e-mail to.

Other files you may want to change:

- `assets/screenshots/`: app screenshots. Add the files and list them in `screenshots.js`; see the README in that folder for the slot names.
- `assets/support/instapay-qr.png`: the GCash / InstaPay QR code in the **Support the project** dialog.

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
3. The `CNAME` file already sets the custom domain to **cuedeck.badua.uk**. Point it at GitHub Pages with a DNS record at your DNS provider:
   `CNAME  cuedeck  ruelbadua.github.io`
4. Once the domain shows as verified under **Settings › Pages**, tick **Enforce HTTPS**.

Link previews use `https://cuedeck.badua.uk/assets/brand/og-image.png`. If the domain changes, update `CNAME` and the `og:image`, `og:url` and `canonical` tags in each page's `<head>`.
