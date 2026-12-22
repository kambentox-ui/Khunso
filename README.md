# HNY Surprise 2027 – For Khun Zo

## Character asset
The supplied reference image is included as `assets/bunny/bunny-idle.png`. This starter project deliberately uses the same original image on all five screens so the character identity remains consistent. The CSS only moves/tilts/bounces the complete image; it does not fake facial expressions or independently animate limbs. For accurate waving, flower-holding, or sad poses, create additional transparent PNGs from the same reference and replace the corresponding `<img>` sources in `index.html`.

## Setup
1. Upload the project files to a GitHub repository. Keep the folder structure unchanged.
2. Open `apps-script/Code.gs` in a new Google Apps Script project.
3. In Project Settings, set the time zone to `Asia/Bangkok`.
4. Run `setupSheet()` once and approve the requested Google permissions.
5. Deploy > New deployment > Select type: Web app.
   - Execute as: Me
   - Who has access: Anyone
6. Copy the Web App URL ending in `/exec`.
7. The supplied `js/script.js` is already configured with the Web App URL you provided. If you create a new deployment URL later, replace `APPS_SCRIPT_URL` with the new `/exec` URL.
8. Commit and push the change to GitHub.
9. In GitHub repository Settings > Pages, choose Deploy from a branch, select `main` and `/ (root)`, then Save.
10. Open the published GitHub Pages URL and test YES/NO. Check the `Responses` tab in the Google Sheet.

## Music
The YouTube iframe is created only after the visitor clicks the gift button and remains mounted while the page screens change. YouTube may block playback because of browser settings, video owner embed restrictions, region restrictions, or network policy. The site cannot force playback in those cases.

## Data transport and security notes
The frontend uses JSONP through a script element to read a small success/failure response from Apps Script without relying on CORS response headers. Only answer, click count, session ID and callback are sent. Do not add private or sensitive information to these URL parameters. JSONP is a public endpoint: anyone who obtains the URL can attempt to call it. The server validates the answer and fields, uses a script lock, and caches a session ID to reduce duplicate submissions. These are basic safeguards, not strong authentication or guaranteed spam prevention. A client-side secret would not secure a public site.

## Important behavior
- The site displays the YES/NO ending immediately after selection; saving happens in the background. The current single-image version cannot visually change the bunny into a true flower-holding or sad pose; it only applies safe whole-image movement and changes the scene mood.
- The Apps Script JSONP callback logs the result in the browser console and displays a save status under the YES/NO ending. Because a user may close the page or lose connection, the site cannot guarantee that a response was stored unless the callback arrives. Verify the `Responses` sheet during testing.
- NO moves away three times on desktop hover or touch attempts; after that it can be selected.
- The supplied reference image is used for all states until additional matching poses are supplied.
- Respect for reduced-motion preferences is built in.

## File map
- `index.html`: five screens and persistent music button/player host.
- `css/style.css`: responsive visual design and CSS animations.
- `js/script.js`: navigation, greeting typewriter, YES/NO behavior and Sheets submission.
- `js/animation.js`: celebration effects and reduced-motion detection.
- `js/music.js`: persistent YouTube embed and mute toggle.
- `apps-script/Code.gs`: validation, sheet creation, duplicate protection and append.
- `assets/bunny/bunny-idle.png`: supplied character reference.


## This configured repair package
- `js/script.js` includes the Web App URL supplied by the site owner.
- The YES/NO ending displays pending, success, or failure feedback for the save request.
- The request includes a cache-busting parameter and reports JSONP load errors with a more specific message.
- After uploading these files to GitHub, allow Pages to redeploy, then hard-refresh the site (Ctrl+F5) before testing.


## Proposal curtain transition update
- Added `assets/bunny/bunny-companion.png`, a matching companion bunny illustration.
- Selecting YES or NO immediately starts the existing Google Sheets JSONP save and plays a short companion-walk + pink-curtain close/open transition before revealing the selected ending.
- The original `Code.gs`, Google Sheets ID, and Apps Script endpoint are unchanged.
- Upload the updated project files to the existing GitHub Pages repository; no Apps Script redeployment is needed.

## Pink storybook redesign + companion curtain scene
- The screens now use a candy-pink framed storybook style based on the supplied storyboard reference, with responsive layouts for desktop and mobile.
- On YES or NO, the original bunny waits on stage while the companion bunny walks in from the side and joins paws. The pink curtains then close, the selected ending is switched behind the closed curtains, and the curtains open to reveal that ending.
- Google Apps Script saving, music behavior, and the existing YES/NO flow remain unchanged.
