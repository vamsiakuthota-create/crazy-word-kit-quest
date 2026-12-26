# Crazy Kitchen + Word Quest (Upgraded)

Hosted target: `https://vamsiakuthota-create.github.io/crazy-word-kit-quest/`

## What Changed
- **`index.html`**: Unified dashboard, preserved `./crazy-kitchen/index.html` iframe, and clean script loading (`?v=7`).
- **`styles.css`**: Added mobile-first, touch-friendly styling, cards, modals, and confetti animations.
- **`app.js`**: Added persistent `localStorage` state (`CK_WQ_APP_STATE_V1`), daily rewards, streaks, achievements, WebAudio sound effects with mute toggle, and settings modal.
- **`word-quest-data.js`**: Expanded vocabulary bank with meanings, example sentences, synonyms, opposites, 14 themed chapters, and 365 deterministic daily levels.
- **`word-quest.js`**: Replaced MCQ-only flow with **6 interactive mini-games** (Crossword, Word Search with pointer/touch drag, Word Connect, Word Scramble, Picture Quiz, and Missing Letters) plus anti-farming level rewards.

## Upload to GitHub from Android
1. Extract the ZIP on your Android phone.
2. Open **GitHub** in your mobile browser and go to `vamsiakuthota-create/crazy-word-kit-quest`.
3. **Keep your existing `crazy-kitchen/` folder untouched.**
4. Tap **Add file → Upload files** (or replace existing root files):
   - `index.html`
   - `styles.css`
   - `app.js`
   - `word-quest-data.js`
   - `word-quest.js`
5. Commit to `main` and hard-refresh / open an incognito tab on GitHub Pages.

## Testing & Limitations Notes
- Static syntax/structure checks were verified during packaging.
- Because the sandbox cannot execute a live headless browser against your external `crazy-kitchen/` assets, runtime end-to-end touch/iframe verification should be completed on your Android device after upload.
- In `word-quest.js`, the Word Search board uses a fixed 7×7 placement for the first two level words; multi-word diagonal packing can be expanded in a future pass.
