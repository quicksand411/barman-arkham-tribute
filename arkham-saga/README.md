# ARKHAM — The Dark Knight Saga / v2

An independent, noncommercial fan showcase. English-language original editorial design; not an official product.

## GitHub → Vercel
Replace the previous project's files with the contents of this archive (the `public`, `api`, and `vercel.json` must be in the repository root). Import or redeploy the existing GitHub repository in Vercel. Framework preset: Other. Root directory: repository root. Output directory: public. No API keys or build commands are needed. Vercel serves the HTML and runs `api/media.js` to resolve media.

For a static preview run `python3 -m http.server 8080 --directory public` and open http://localhost:8080. Serverless media will not load with this preview; use `vercel dev` (requires Vercel CLI) for the full experience.

## Content
Seven game pages, 92 unique character entries and 200 game-specific dossiers, including the Batmobile. The roster covers major characters, selected supporting cast, biography-only entries and DLC; it is not a definitive index of every named minor NPC or mobile spin-off. Profiles are original summaries; some portraits depict the general DC character rather than the exact game costume. Platform indicators describe released platforms, not present-day regional store availability. The Suicide Squad footer is a fan joke, explicitly distinguished from official continuity.

The catalog is editable in `games.json`, `characters.tsv`, `portraits.json`, and `comics.json`. Run `python3 build_catalog.py` after changing these files. The homepage has independent copy in `public/index.html` and `public/script.js`.

## External assets
- Steam game artwork and screenshots: https://store.steampowered.com/ (Steam CDN and appdetails API). Gallery falls back to promotional artwork if the screenshot request fails.
- Character artwork and comics: https://www.dc.com/ (DC product/character pages and CDN); Arkham community wiki portraits via https://arkhamcity.fandom.com/ and https://arkham.wiki/ if available.
- Transparent Batman cutouts for the homepage: https://www.pngkey.com/ (third-party image links; per-game URLs listed in games.json). Swap these for approved local transparent PNGs in public/assets/renders when available, and rebuild the catalog. If the files cannot load the feature retains its background artwork.
- Fonts: Google Fonts (Barlow and Barlow Condensed). Custom reticle cursors are original SVG files.
- Cover and portrait URLs are external and not bundled. External servers may block requests or change URLs. Comics without a cover and failed portraits display a text fallback.

Batman, Arkham and related characters and images are owned by their respective rights holders. Review each asset's terms and replace it with imagery you have permission to publish before deploying publicly. No affiliation with DC, Warner Bros. Games or the developers.

Static routes and JavaScript syntax were checked. Live external media endpoints, actual Vercel deployment, and browser rendering have not been independently verified in this environment.
