# Podcast-BR-preview

Time-limited verification page for BRIDGE RADIO STUDIO (A05-SHORT-R4/R5, CEO decisions A00-DEC-20261213-04 and -05).
This repository's Pages site is separate from the production site of west-takayama/Podcast-BR.

- `site/`: Podcast-BR build at the revision in `site/preview-revision.txt`, built with
  `VITE_CANDIDATE_FOLDER_ID` and `VITE_POSTING_FOLDER_ID` set to the two isolated test folders
  and `--mode private` (no service worker), then staged by `stage/stage.mjs`
  (noindex, a visible "検証環境" banner, an expiry check, and `sw.js` that retires the earlier preview's worker).
  `site.sha256` lists its files. The page holds no production folder ID, credential, key or production data.
- Public until 2026-12-16 20:00 JST at most. To stop: Actions → "Deploy A05-SHORT-R4 verification page"
  → Run workflow → mode `stopped`. The earlier preview (iPhone media test) remains in this repository's
  history at 7fba048.
- Open it in a Safari private window: it shares the github.io origin with the production app.
