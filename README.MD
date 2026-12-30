# RankedGG

## Upcoming Feature 
* Matchup explorer

## Description
This is an open source project that uses [Open Dota API]("https://docs.opendota.com/").

## Getting Started
- Clone the repo using `gh repo clone cjdomacena/dotabuffer` or `git clone git@github.com:cjdomacena/rankedgg.git`

### Installing Dependencies

* Requires Node.js 22.22.0 or newer
* Locate the folder where you cloned the project
* run `npm install`

### Environment Variables

* Optional: copy `.env.example` to `.env` to change `VITE_IMAGE_CDN`, the base URL for images. Defaults to `https://cdn.cloudflare.steamstatic.com`
* Optional: `OPENDOTA_API_KEY` raises OpenDota's rate limit for server rendered pages. It is read by the server only; on Netlify set it in the site's environment variables, and locally export it in your shell

### Rendering and caching

The home page, `/heroes/*` and `/players/:id` are server rendered and cached by Netlify's CDN, then refreshed in the background (ISR): home and player pages every 10 minutes, trending and hero breakdowns hourly, the hero list and hero pages daily. Other pages fetch their data in the browser.

An uncached player page makes several OpenDota requests, so set `OPENDOTA_API_KEY` in production.

`/draft` (hero counter suggestions, using pro matches from the past year, with a lane map) and `/items` (item explorer) are server rendered too. The map in `public/images/dota_map.webp` is the patch 7.40 minimap from [odota/web](https://github.com/odota/web); Dota 2 artwork belongs to Valve.

### Run Project

* `npm run dev` or `npm run dev -- --host`

### Feature Request or Issues
* If you have encoutered any issues or want to request additional features, please create a ticket [here](https://github.com/cjdomacena/dotabuffer/issues). Thanks!!

## License

This project is licensed under the MIT License - see the [LICENSE.md](https://github.com/cjdomacena/rankedgg/blob/master/LICENSE.MD) file for details


## Acknowledgments
Inspiration, code snippets, etc.
* [Stratz](https://stratz.com/)
* [OpenDota](https://www.opendota.com/)
* [Dota2](https://www.dota2.com/home)


