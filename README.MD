# GamerGG

## Upcoming Feature 
* Matchup explorer

## Description
This is an open-source Dota 2 stats project that uses the [OpenDota API](https://docs.opendota.com/).

Yes, this project is vibe coded. Contributions, reviews, and reality checks are welcome.

## Getting Started
- Clone the repo using `gh repo clone cjdomacena/rankedgg` or `git clone git@github.com:cjdomacena/rankedgg.git`

### Installing Dependencies

* Requires Node.js 22.22.0 or newer
* Locate the folder where you cloned the project
* run `npm install`

### Environment Variables

* Optional: copy `.env.example` to `.env` to change `VITE_IMAGE_CDN`, the base URL for images. Defaults to `https://cdn.cloudflare.steamstatic.com`
* Optional: `OPENDOTA_API_KEY` raises OpenDota's rate limit for server rendered pages. It is read by the server only; on Netlify set it in the site's environment variables, and locally export it in your shell
* Optional: `SITE_URL` sets the canonical public origin for the homepage, social previews, `/robots.txt`, and `/sitemap.xml`. Set it to the production origin (for example, `https://your-domain.example`) if it differs from Netlify's `URL`; without either, the request origin is used. Do not include a path or query string.

### Rendering and caching

The home page, `/heroes/*` and `/players/:id` are server rendered and cached by Netlify's CDN, then refreshed in the background (ISR): home and player pages every 10 minutes, trending and hero breakdowns hourly, the hero list and hero pages daily. Other pages fetch their data in the browser.

The homepage also shows official Dota 2 announcements from [Steam's RSS feed](https://store.steampowered.com/feeds/news/app/570/?l=english). News is fetched on the server and cached for 15 minutes; if Steam is unavailable, the rest of the homepage still works.

An uncached player page makes several OpenDota requests, so set `OPENDOTA_API_KEY` in production.

`/draft` (hero counter suggestions, using pro matches from the past year, with a lane map) and `/items` (item explorer) are server rendered too. The map in `public/images/dota_map.webp` is the patch 7.40 minimap from [odota/web](https://github.com/odota/web); Dota 2 artwork belongs to Valve.

`/search` finds players, heroes, and matches. `/players?q=...` remains available for player searches.

Each hero page has a Guide tab (`/heroes/:id?tab=guide`) with lane-specific item builds, skill order, and talents from recent professional matches, plus links to community guides on Steam.

### Hero data and patches

Hero stats, abilities, and talents are stored in `data/heroes.json`; `data/hero-index.json` provides a smaller copy for browser components. The GitHub Actions workflow checks Valve's patch list daily at 06:00 UTC, but downloads and commits hero data only when a new patch appears. The hero list and hero detail pages show the stored patch and update date. Live win rates and match data still come from OpenDota.

Run `npm run sync:heroes` to check and sync locally, or `FORCE=1 npm run sync:heroes` to refresh silent hotfixes. See [the contributing guide](./CONTRIBUTING.md) for the workflow and Netlify setup, and [CHANGELOG.md](./CHANGELOG.md) for project and patch updates.

### Run Project

* `npm run dev` or `npm run dev -- --host`

### Feature requests and issues

- [File a bug or request a feature on GitHub](https://github.com/cjdomacena/rankedgg/issues/new/choose).
- [Browse existing issues](https://github.com/cjdomacena/rankedgg/issues).
- [Read the contributing guide](./CONTRIBUTING.md).

## License

This project is licensed under the MIT License - see the [LICENSE.md](https://github.com/cjdomacena/rankedgg/blob/master/LICENSE.MD) file for details


## Acknowledgments
Inspiration, code snippets, etc.
* [Stratz](https://stratz.com/)
* [OpenDota](https://www.opendota.com/)
* [Dota2](https://www.dota2.com/home)


