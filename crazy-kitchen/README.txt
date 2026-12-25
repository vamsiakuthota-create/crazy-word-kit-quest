CARNIVAL BLAST — MOBILE WEB BUILD 1.3

This is a mobile-first Progressive Web App (PWA) update of the browser prototype.

CHANGES IN 1.3
- Added Android Chrome PWA install-prompt support where the browser makes it available.
- Added a Carnival Tiger-inspired app icon in SVG and PNG sizes.
- Updated manifest with portrait orientation, standalone display, scope and Android icon sizes.
- Updated offline cache version and precache list.
- Kept the existing puzzle, boosters, zones, local daily reward and local leaderboard.

HOW TO TRY ON YOUR ANDROID PHONE
1. The ZIP must first be hosted on an HTTPS website for PWA installation and service-worker offline caching. Opening index.html directly from a file manager will let you try the game but will NOT enable PWA installation/offline service-worker features.
2. Once hosted on HTTPS, open the game URL in Chrome.
3. Use Chrome's Install app prompt if it appears. Otherwise open Chrome's ⋮ menu and choose Install app or Add to Home screen.
4. Launch Carnival Blast from the new home-screen icon. Test airplane mode after the first successful online load.

IMPORTANT LIMITATIONS
- This is a PWA/web app, NOT a native Android APK or Play Store AAB.
- This environment has not hosted the files on HTTPS, so the install prompt and offline cache have not been verified on a device.
- The tiger icon is a simple original vector illustration; it is not bespoke 3D artwork.
- Leaderboard is local to this browser/device. A global leaderboard requires a backend and internet.
- No AdMob integration yet. Web PWA ad integration and native AdMob are different; native AdMob generally requires a native Android wrapper and policy review.
- No physical-device gameplay QA has been performed.
