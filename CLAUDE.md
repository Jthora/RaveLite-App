# Notes for Claude

RaveLite is an Android training app. The app is in `RaveLiteApp/` (React
Native). How it works: `docs/architecture.md`. How to contribute, the
house style and the writing rules: `CONTRIBUTING.md`.

- All text people read follows CONTRIBUTING.md › Writing app text and its
  glossary. That includes docs, the store listing, release notes and
  commit titles, as well as the app.
- Do not swap one punctuation habit for another. If a sentence has an em
  dash or a semicolon, write two sentences. Do not replace the dash with a
  semicolon, a colon or a middle dot.
- No "It's not X. It's Y.", no closing one-liners, no sentences that
  announce importance.
- Write each fact in one place, and check every number and claim against
  the code before writing it.
- Commit titles say what changed, in plain words.
- Run jest, tsc and eslint one at a time, not in parallel.
- Keep the author's personal details out of the repo.
