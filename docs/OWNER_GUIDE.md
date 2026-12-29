# Owner guide

How to run this site on your own.

## What you own

| Part | Where | Used for |
|---|---|---|
| Code | [GitHub repository](https://github.com/Devansh69001/portfolio.dev) | Every change and its history |
| Hosting | [Cloudflare dashboard](https://dash.cloudflare.com), Worker `portfolio` | The live site |
| Content and messages | Cloudflare D1, database `portfolio-db` | Text edited in the admin area, contact messages |
| Admin area | `/admin` on the live site | Editing content, reading messages |

Vercel is not used. `vercel.json` keeps its automatic builds off.

Turn on two-factor sign-in for GitHub, Cloudflare and the email account behind them. Whoever controls that email account can reset the other two. Keep the recovery codes offline.

## Set up a computer

1. Install [Node.js](https://nodejs.org) 22.19 or newer and [Git](https://git-scm.com).
2. Get the code and its packages:

```powershell
git clone https://github.com/Devansh69001/portfolio.dev.git
```

```powershell
npm install
```

## Publish a code change

Content edited in the admin area is live at once. These steps are only for code.

1. Check it: `npm test`, `npm run typecheck` and `npm run build`.
2. Commit and push it to GitHub. Pushing alone does not update the live site.
3. Sign in to Cloudflare, publish, then sign out:

```powershell
npx cf auth login
```

```powershell
npm run deploy
```

```powershell
npx cf auth logout
```

The sign-in is stored in a plain file on the computer and allows full control of the Cloudflare account, so sign out when you finish.

If a new version has a problem, open the Worker in the Cloudflare dashboard, go to **Deployments** and roll back to the previous one.

## Admin account

- Create it once at `/admin/setup`. This needs the setup token, which is a Cloudflare secret called `ADMIN_SETUP_TOKEN`. After that the setup page refuses everyone.
- Forgotten password, or someone else may know it: sign in to Cloudflare as above, then run the command below. It sets a new password and signs out every device.

```powershell
npm run admin:reset -- --remote
```

- Contact messages appear in the admin area under **Messages**. No email is sent, so check there.

## File uploads

Editing text works without extra setup. Uploading files in the admin area needs Cloudflare R2:

1. In the Cloudflare dashboard, open **R2** and enable it. Cloudflare may ask for a payment card. [Prices and free allowance](https://developers.cloudflare.com/r2/pricing/).
2. Create a bucket called `portfolio-media`. Leave public access off, because the site serves the files itself.
3. Set `PRODUCTION_R2_ENABLED` to `true` in `cloudflare.config.ts` and publish.

Uploads accept JPG, PNG, WebP, ICO and PDF only, up to 5 MB for images and 10 MB for PDFs.

## Rules that keep it safe

- Never commit `.dev.vars`, `.dev.vars.production` or `_portfolio_reference/`. Git ignores them.
- If a password or token is ever pushed or shared, change it at once. Deleting the file is not enough.
- Back up the database before applying a migration to the live site.
