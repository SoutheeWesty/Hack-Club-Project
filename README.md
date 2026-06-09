# Hack Club Resource Portal

A static, Hack Club-themed portal for sharing approved learning resources with friends.

This project intentionally avoids proxying or bypassing Microsoft Family, school, workplace, or network controls. It is designed for safe sharing: friends sign in with Hack Club, then use a curated list of links that your club has reviewed.

## What is included

- A responsive static website in `index.html`, `styles.css`, and `script.js`.
- A Hack Club OAuth/OIDC sign-in link generator.
- A curated approved-resource grid.
- Copyable steps you can send to friends.
- A deployment checklist for static hosts.

## Run locally

Use any static file server from the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Set up Hack Club authorization

Hack Club Auth docs:

- OAuth guide: <https://auth.hackclub.com/docs/oauth-guide>
- OIDC guide: <https://auth.hackclub.com/docs/oidc-guide>

Steps:

1. Go to <https://auth.hackclub.com> and create a developer app.
2. Add your deployed portal callback URL as the redirect URI.
3. Copy the client ID into the portal form.
4. Keep the client secret private. Do not put it into this static site.
5. Add a backend or serverless callback that exchanges the returned `code` for tokens at `https://auth.hackclub.com/oauth/token`.
6. Validate the ID token on the backend before unlocking private features.

## Make it easy for friends

After deploying, send this:

```text
1. Open the portal link I send you.
2. Click “Set up Hack Club auth” and sign in with your Hack Club account.
3. Pick an approved resource card from the portal.
4. If a link is not listed, send me a request so I can review and add it.
```

## Deploy

This site has no build step. Deploy the repository root with GitHub Pages, Netlify, Vercel, Cloudflare Pages, or another static host.

## Customise resources

Edit the `resources` array in `script.js` to add or remove approved links.
