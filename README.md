# Jackson Hole Candle Company website

Needs Node 22.12+ (or 20.19+). Use a new Google Sheet, separate from the firewood one.

## Run it
    npm install
    npm run dev

## Connect the Google Sheet (one time)
1. Create a new Google Sheet, then open **Extensions > Apps Script**.
2. Replace the editor contents with `google-apps-script/Code.gs` and save.
   Optional: put your email in `NOTIFY_EMAIL` to be told about new requests.
3. Choose the `setup` function, click **Run**, and approve access.
   This creates the `Submissions` and `Items` tabs.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
5. Copy the URL ending in `/exec`.
6. Copy `.env.example` to `.env` and set `VITE_SCRIPT_URL=` to that URL.
7. Restart `npm run dev`, send a test request and check the `Submissions` tab.

If you edit the script later: **Deploy > Manage deployments > Edit > New version**, so the URL stays the same.

## Captcha and honeypot
The captcha is Cloudflare Turnstile (free).
1. In the Cloudflare dashboard, open **Turnstile** and add a widget. Add your site's domain, plus `localhost` for testing.
2. Put the **site key** in `.env` as `VITE_TURNSTILE_SITE_KEY=`.
3. In Apps Script, open **Project Settings > Script Properties** and add `TURNSTILE_SECRET` with the **secret key**.
4. Run `setup` again and approve the new permission to contact an external service.
5. **Deploy > Manage deployments > Edit > New version**, then rebuild the site.

The script rejects every submission until the secret is set.
The honeypot is a hidden `website` field. Anything that fills it in is silently discarded.

## Post a new item
Add a row to the `Items` tab:

| Column | What to enter |
|---|---|
| Title | Scent name. Teton Spring, First Light, Mountain Lilac and Spiced Skies pick up their photo and color automatically |
| Description | Optional short text |
| Price | e.g. `10` or `$10`. Blank shows "Ask for price" |
| Status | e.g. `New`, `Available`, `Sold out` (anything with "sold" disables ordering) |
| Image URL | Optional direct public image link |
| Date Posted | Newest shows first |
| Show | Tick to publish |
| Color | Optional: `blue`, `teal`, `lilac` or `burgundy` |

Only list candles that are ready to sell.

## Your images, pickup and shipping
Edit `src/config.js`. Image files go in `public/images`. The browser tab icons are `public/favicon.png` and `public/apple-touch-icon.png`.

## Publish
Local: `npm run build`, then upload `dist/`.
GitHub Actions: add `VITE_SCRIPT_URL` and `VITE_TURNSTILE_SITE_KEY` as repository Variables, pass them as `env` on the build step, and use `node-version: 22`.
Add `jacksonholecandlecompany.com` to the Turnstile widget's domains.
