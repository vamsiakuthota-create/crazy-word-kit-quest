WORD QUEST V13 - HINTS + IMMERSIVE BACKGROUNDS

This is an update to the Word Quest V12 build.

FILES TO REPLACE IN YOUR REPOSITORY ROOT:
- word-quest.js
- styles.css
- index.html (included unchanged for a complete root-file update)
- app.js (included unchanged)
- word-quest-data.js (included unchanged)
- validate-levels.js (included unchanged)

WHAT CHANGED
1. Added a Hint action to Word Connect, Word Detective, Sentence Master and Word Categories.
2. Kept the existing Hint actions in Crossword Quest, Word Hunter and Mystery Escape.
3. Added a more colorful adventure-style dashboard hero with layered glow/orbit effects and richer game cards.
4. Added distinct scenic color atmospheres for Crossword, Hunter, Sentence, Detective, Categories and Connect gameplay screens.
5. Enhanced the Crossword landscape panel with layered CSS scenery.

HINT BEHAVIOR
- Crossword: reveals the next unrevealed letter in an unsolved answer.
- Word Hunter: gives the first letter and word length for an unfound word.
- Word Connect: gives the answer length, starting letter and next letter to try.
- Word Detective: gives answer length, starting letter and meaning.
- Sentence Master: reveals the next correct word in sequence.
- Word Categories: places one correct word in its matching category as a nudge.
- Mystery Escape: retains its existing clue hint.

SAFE UPDATE NOTES
- Existing storage keys and saved progress logic are unchanged.
- Word vocabulary data and 365-level dataset are unchanged.
- This ZIP does not include the Crazy Kitchen folder. Keep your existing crazy-kitchen/ directory and assets untouched.
- Replace the files in the repository root, not the contents of crazy-kitchen/.

VALIDATION
- node --check word-quest.js: passed
- node --check app.js: passed
- validate-levels.js: 8 chapters, 6 modes, 365 levels, 60-word bank, 0 errors, 0 warnings
- Browser interaction testing has not been performed in this environment.
