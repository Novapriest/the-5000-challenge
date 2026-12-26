# The 5,000 Challenge

A static campaign website for GitHub Pages with optional Supabase referral analytics.

## Included
- Glass-futuristic responsive landing page
- Facebook profile follow link for `bertuskriel85`
- WhatsApp and Facebook sharing
- Personal referral links
- Anonymous visit and referral-visit counts through Supabase
- No collection of names, emails, passwords or Facebook credentials

**Important:** referral visits are not verified Facebook follows. Facebook follower totals must be checked on Facebook and updated separately. This starter does not use fake followers, auto-following, scraping or forced engagement.

## 1. Create Supabase
1. Create a free project at https://supabase.com/.
2. Open **SQL Editor** in your Supabase dashboard.
3. Run the full contents of `supabase-schema.sql`.
4. Open **Project Settings → API**.
5. Copy the Project URL and anon/public key.

## 2. Connect the website to Supabase
Open `app.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_KEY`

Use the **anon/public** key only. Never put a `service_role` or secret key in browser code.

## 3. Publish with GitHub Pages
1. Create a new public GitHub repository, for example `the-5000-challenge`.
2. Upload `index.html`, `styles.css`, `app.js`, `supabase-schema.sql` and `README.md` to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/the-5000-challenge/`.

## 4. Test
- Open the published page.
- Confirm the Facebook button opens `https://www.facebook.com/bertuskriel85`.
- Copy your personal link.
- Open that link in a private/incognito window or another browser to test referral visits.
- Confirm campaign visit and referral visit totals update after Supabase is connected.

## Notes
- GitHub Pages is static hosting. Supabase provides the small server-side functions used for anonymous analytics.
- The campaign countdown is not started automatically in this starter. Set a real start/end time before advertising a 24-hour window.
- Add a proper privacy notice before broad promotion. The database stores anonymous visit timestamps and referral codes.
- Keep the Supabase anon key protected with the included restricted RPC design. Do not expose secret keys.
