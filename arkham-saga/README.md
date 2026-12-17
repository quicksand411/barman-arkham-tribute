# ARKHAM — The Dark Knight Saga / v2.2

An independent, noncommercial fan showcase. English-language original editorial design; not an official product.

## GitHub → Vercel
Replace the previous project's files with the contents of this archive (the `public`, `api`, and `vercel.json` must be in the repository root). Import or redeploy the existing GitHub repository in Vercel. Framework preset: Other. Root directory: repository root. Output directory: public. No API keys or build commands are needed. Vercel serves the HTML and runs `api/media.js` to resolve media.

For a static preview run `python3 -m http.server 8080 --directory public` and open http://localhost:8080. Serverless media will not load with this preview; use `vercel dev` (requires Vercel CLI) for the full experience.

## Content
Seven game pages, 92 unique character entries and 200 game-specific dossiers, including the Batmobile. The roster covers major characters, selected supporting cast, biography-only entries and DLC; it is not a definitive index of every named minor NPC or mobile spin-off. Profiles are original summaries. Game portraits are keyed by both game and character. Missing game-specific images are left unfilled; no comic or cross-game fallback is used. Platform indicators describe released platforms, not present-day regional store availability. The Suicide Squad footer is a fan joke, explicitly distinguished from official continuity.

The catalog is editable in `games.json`, `characters.tsv`, `game-portraits.json`, and `comics.json`. Run `python3 build_catalog.py` after changing these files. The homepage has independent copy in `public/index.html` and `public/script.js`.

## External assets
- Steam game artwork and screenshots: https://store.steampowered.com/ (Steam CDN and appdetails API). Gallery falls back to promotional artwork if the screenshot request fails.
- Character artwork: game-specific images from https://arkhamcity.fandom.com/wiki/Character_Bio and explicitly tagged images from character pages on the same wiki. Comics covers retain their DC publisher sources. In-game character biographies may contain illustrated portraits, especially in Asylum.
- The homepage uses only game background artwork. The character lookup prefers a verified game-specific render, then an in-game biography; no other continuity is substituted.
- Fonts: Google Fonts (Barlow and Barlow Condensed). The standard system cursor is used.
- Cover and portrait URLs are external and not bundled. External servers may block requests or change URLs. Comics without a cover and failed portraits display a text fallback.

Batman, Arkham and related characters and images are owned by their respective rights holders. Review each asset's terms and replace it with imagery you have permission to publish before deploying publicly. No affiliation with DC, Warner Bros. Games or the developers.

Static routes and JavaScript syntax were checked. Live external media endpoints, actual Vercel deployment, and browser rendering have not been independently verified in this environment.
