WORD QUEST 365 — PATCH PACKAGE

This is an add-on for the existing Crazy Kitchen & Word Quest GitHub Pages app.
It does not replace the Crazy Kitchen files.

FILES
- word-quest-365.js: replaces the Word Quest data and screen flow at runtime.
- index.html: updated index file that loads the add-on after the existing app scripts.

INSTALL
1. Open your repository: vamsiakuthota-create/crazy-word-kit-quest
2. Replace the root index.html with the index.html included here.
3. Upload word-quest-365.js to the repository root.
4. Commit both files to the main branch.
5. Open the live game and refresh. If old content appears, open in a private tab or clear the site's cached files.

WHAT CHANGES
- 365 levels and 365 daily challenges, indexed by local calendar day.
- The first 30 levels use child-friendly picture/emoji clues and familiar words.
- Difficulty rotates Easy → Medium → Hard, then repeats.
- Each level has three questions covering word-picture matching, meanings, opposites and context.
- Colourful mobile-friendly screens, stars, progress, XP, coins and confetti.
- Uses the existing APP_STATE local save and keeps the Crazy Kitchen iframe intact.

NOTE
This is a front-end patch, not a server-side account sync. Progress stays in the browser's local storage. The 365 daily challenge repeats on a 365-day cycle.
