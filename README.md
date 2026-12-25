# Crazy Kitchen & Word Quest (Two-Game Mobile App)

## Project Structure
- `index.html` — Main app dashboard + navigation shell
- `styles.css` — Responsive mobile UI & animations
- `app.js` — Shared profile, XP, coins, daily streak, rewards, settings & `localStorage` saving
- `word-quest-data.js` — **100 unique, populated Word Quest levels** across 10 chapters
- `word-quest.js` — Full Word Quest game engine (MCQ, meanings, antonyms, synonyms, spelling, missing letters, word scramble, sentence builder, riddles, mixed champion, hints, review wrong answers, endless mode)
- `crazy-kitchen/index.html` — Isolated folder for your existing **Crazy Kitchen 3D** project

## Integrating Your Existing Crazy Kitchen 3D Game
1. Copy your existing Crazy Kitchen 3D `index.html` and all of its assets/scripts into the `crazy-kitchen/` folder.
2. Do not modify any Word Quest files. Because Crazy Kitchen loads in its own isolated container (`iframe`), there is zero CSS or JS interference.

## Deploying to GitHub Pages
1. Create a new repository on GitHub (e.g. `crazy-kitchen-word-quest`).
2. Upload all files from this folder to the root of the repository.
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. Wait 1–2 minutes and open the published `https://<your-username>.github.io/<repo-name>/` URL on your Android phone or desktop.
