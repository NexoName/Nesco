NESCO PWA — VERSION 1.0

CONTENTS
- index.html: app structure
- styles.css: responsive dark/light UI
- app.js: tasks, notes, timer, local storage and navigation
- manifest.webmanifest: install metadata
- sw.js: offline cache
- icons/: app icons

DEPLOY FOR FREE WITH CLOUDFLARE PAGES
1. Extract this ZIP on your phone.
2. Create a GitHub account (if needed) and a new PUBLIC repository named nesco.
3. In the repository, use Add file > Upload files. Upload all files and the icons folder (not the ZIP itself). Commit to main.
4. Sign in to Cloudflare and open Workers & Pages.
5. Create application > Pages > Import an existing Git repository.
6. Select the nesco repository.
7. Framework preset: None. Build command: leave blank. Build output directory: / (or . if the dashboard requires a value).
8. Deploy. Cloudflare will provide an HTTPS URL such as https://nesco.pages.dev.
9. Open the URL in Chrome on Android. Menu (⋮) > Install app / Add to Home screen.

UPDATING
Edit files in GitHub and commit changes. Cloudflare automatically redeploys.
If you change app assets or code and an old version remains cached, change CACHE='nesco-v1' in sw.js to nesco-v2, commit, then reload the app.

IMPORTANT
- Tasks and notes are stored in this browser on this device using localStorage.
- Clearing browser/site data can erase them. Use Settings > Export your data regularly.
- Local data does not sync between devices.
- This is a static front-end app. It does not yet have user accounts, cloud sync, payments or analytics.
- No API keys or passwords are needed.
