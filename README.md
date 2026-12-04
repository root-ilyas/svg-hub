# SVG Hub

A static icon website: **32,000+ SVG icons** (outline, filled, duotone, thin, light, bold, sharp), searchable by name and category.
Pick any colour (hex, rgb(), hsl(), colour names), add a background shape, then **download SVG / PNG**, **copy the SVG code**, copy **React (JSX)** or a **data URI**. Select many icons and download them as one **ZIP**.

No server, no build step, no dependencies. It is plain HTML + JS + data files.

## Using the site

- **Pages**: results are shown 80 per page (choose 40 / 80 / 120 / 200 with *Per page*). The page number is kept in the URL, so a link like `#q=heart&p=2` opens that exact page.
- **Favorites**: tap the heart on any icon (or *Add to favorites* in the detail window). *Favorites* in the toolbar shows only your liked icons, where you can unlike, download them all as a ZIP, or clear the list. Favorites are saved in your browser (localStorage) on your device only.
- **Filter bar**: it fades away while you scroll down and comes back when you scroll up (desktop). A round button appears to jump back to the top.

## Put it online with GitHub Pages (free)

1. Create a new repository on GitHub (for example `svg-hub`). Set it to **Public**.
2. Upload **everything in this folder** (index.html, credits.html, assets/, data/, tools/, README.md, .nojekyll). On github.com use *Add file → Upload files*; drag the files and folders in.
3. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. After a minute your site is live at `https://YOUR-USERNAME.github.io/svg-hub/`.

The `data/` folder is about 14 MB. GitHub Pages compresses it when serving, so visitors download far less.

## Run it on your computer

Double-click `index.html`. It also works from a local folder because the data files are plain scripts. (If you prefer a server: `python3 -m http.server`, then open http://localhost:8000.)

## What is inside

| Part | What it does |
|---|---|
| `index.html`, `assets/` | The website |
| `data/index.js` | Small index of every icon (name, style, category) used for instant search |
| `data/pack-*.js` | The actual SVG shapes, one file per icon set, loaded only when needed |
| `credits.html` | Credits and licences page (generated from the index) |
| `tools/build-data.cjs` | Rebuilds `data/` (needs `npm i react-icons react react-dom`, then `node tools/build-data.cjs`) |
| `tools/hub-originals.src.js` | The 79 original "Hub Originals" icons. Edit or add icons here, then rebuild |

## Licences (important)

The icons are made by other open-source projects and each keeps its own licence (MIT, ISC, Apache-2.0, SIL OFL, CC BY 4.0). They are free to use in apps and websites, but keep `credits.html` on your site, and keep the credit where a licence asks for it (CC BY 4.0, SIL OFL, Apache-2.0). Full terms are linked on the credits page.
Brand and company logos were left out on purpose (they are trademarks). A few brand-like names may still slip through; remove any you spot by adding its word to the `BRAND` list in `tools/build-data.cjs` and rebuilding.
The 79 "Hub Originals" icons are original work made for this project.

To rename the site, edit the `<title>` and the `<h1>` text in `index.html`. The look (glass, bubbles, metallic buttons, dark and light themes) lives in `style.css`.
