# Contributing to RankedGG

Thanks for helping improve RankedGG! This is an open-source, vibe-coded project.
Bug reports, ideas, documentation fixes, and pull requests are welcome.

## Before you start

- [Search existing issues](https://github.com/cjdomacena/rankedgg/issues) before filing a duplicate.
- [File a bug or request a feature](https://github.com/cjdomacena/rankedgg/issues/new/choose). For a bug, include the page URL, browser, steps to reproduce, expected behavior, and the actual behavior. Match IDs and hero names are especially helpful.
- For a large change, open an issue first so we can agree on scope. Keep pull requests focused and include screenshots for visual changes.

## Local setup

1. Fork and clone the repository.
2. Install Node.js 22.22 or newer and run `npm ci`.
3. Optionally copy `.env.example` to `.env` and configure the variables described in the [README](./README.MD).
4. Create a branch: `git switch -c feature/your-change`.
5. Run `npm run dev`.

## Checks

```sh
npm test
npm run build
```

Add focused tests for changed behavior, and describe any manual testing in your pull request. Do not commit secrets or environment files. Please add user-visible changes to [CHANGELOG.md](./CHANGELOG.md) under **Unreleased**.

## Hero data

- `data/heroes.json` is the full hero and ability snapshot used by the server. `data/hero-index.json` is a smaller snapshot for browser components. Both are generated; do not edit them manually.
- `npm run sync:heroes` checks Valve's patch list and downloads heroes only if the patch changed. `FORCE=1 npm run sync:heroes` refreshes a silent hotfix without a new patch number.
- The workflow checks daily at 06:00 UTC, but makes no data changes if the patch is unchanged. It commits automatic data updates to the default branch; if that branch is protected, allow the bot to push or adjust the workflow to open a pull request instead.
- If Netlify does not redeploy when the bot pushes, add a Netlify build hook URL as the GitHub Actions secret `NETLIFY_BUILD_HOOK`. The workflow invokes it only when data changed.
- Live match statistics still come from OpenDota. The sync uses OpenDota for a few fields Valve does not expose (including base attack time and talent fallbacks), but normal hero page rendering does not depend on it.

## Submitting

Push your branch to your fork and open a pull request against the default branch. Include what changed, why, related issue links, and the checks you ran. Be kind and respectful in issues and reviews.
