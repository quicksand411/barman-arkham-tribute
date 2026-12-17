# ARKHAM — The Dark Knight Saga

A noncommercial fan showcase of the four core Batman: Arkham games and selected additional titles. Original website design; not an official product.

## Preview locally

Run `python3 -m http.server 8080 --directory public` and open http://localhost:8080, or open `public/index.html` directly.

## GitHub → Vercel

1. Create an empty GitHub repository, and push this directory to it (or upload its contents).
2. In Vercel, choose **Add New → Project**, import the repository, and deploy. The included `vercel.json` serves the static `public` directory. No runtime dependencies, build step, environment variables or API keys are required.

## Assets

The game images are official Steam listing artwork, referenced via its public CDN (no files from the games are included). Attribution: respective game publishers and rights holders; see the links in the site. Typography is loaded from Google Fonts (Barlow and Barlow Condensed). Internet access is required for these assets. Before public deployment, review the applicable rights and replace imagery with assets you have permission to use if necessary. If the external host changes URLs, update the links in `index.html` and the game definitions in `script.js`.

The artwork is decorative in the feature; the game titles and descriptions are original editorial copy, not official marketing copy.
