# Hutchings Photography

The Hugo site for hutchingsphotography.com: the work of Richard and Amy Hutchings.

## Run it

Needs Hugo extended. The site is built and tested with v0.162.1; older versions may not build it.

```
hugo server          # preview at http://localhost:1313/
hugo --gc --minify   # build into public/
hugo server --config hugo.toml,preview.toml   # preview with unconfirmed facts, marked in red
node --test worker/index.test.mjs             # contact form checks, nothing is sent
```

## Where things live

| Path | What it is |
| --- | --- |
| `hugo.toml` | Site settings and the menu |
| `content/` | One folder per page |
| `data/` | Books, films, timeline and clients: everything the site shows |
| `private/` | Unconfirmed facts and draft copy. Ignored by git, shown only in the preview |
| `worker/` | The Cloudflare Worker for the contact form, and its checks |
| `layouts/` | Templates, at the repo root like hutchingsgallery (no separate theme) |
| `assets/css/main.css` | All styling; color and type settings are at the top |
| `assets/js/main.js` | The phone menu, photo viewer and contact form |
| `wrangler.jsonc` | Cloudflare deployment settings (see "Deployment") |
| `static/fonts/` | Self-hosted Archivo and Inter, with their licenses |

## Confirming a fact

A row in `data/` is shown when it has `confirmed: true` (the family has checked it) or
`publish: true` (well sourced, not checked yet; its `source` says where it came from). Once the
family approves a row, set `confirmed: true`. To take one down, delete it.

Weaker leads are in `private/data/<file>.yaml`. When one is settled, move its row to `data/`.

Book covers go in `assets/covers/`, with `cover: "covers/<name>.jpg"` on the book's row.
A film's `link` makes its title a link, usually to IMDb.

## Adding a photograph

Put the image (2400px at most on the long side) in the page's folder, such as
`content/photography/stock/`, and describe it in that page's front matter:

```yaml
resources:
  - src: "picnic.jpg"
    params:
      alt: "Three children sharing a picnic"
      caption: "Picnic, New Rochelle."
      year: 1988
      credit: "Photograph by Richard Hutchings"
      rights_holder: "Richard Hutchings"
      cleared: true
```

Without `cleared: true` an image is left out. A cleared image with no credit, alt text or rights
holder stops the build. The first image on a profile or collection page is also its main picture,
and the home page picture goes in `content/`. Originals are never published, only resized copies.
Because the repo is public, do not commit an image until it is cleared.

## Placeholders

Until there are cleared photographs, use a plain gray block. Never use stock photos or
AI-generated images. In content:

```
{{< placeholder width="1200" height="800" >}}
```

## Rules

- The repo is public. No secrets, email addresses or personal contact details.
- `DESIGN.md`, `RESEARCH.md` and `private/` are private, and listed in `.gitignore`. Keep your own
  backup: git does not hold a copy.
- Facts the family has not confirmed stay out of the published site.
- No image goes in without a known rights holder and permission.

## Secrets

Four, set in the Cloudflare dashboard (Worker > Settings > Variables and Secrets) and never
committed: `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO` (one address, or several separated by
commas) and `TURNSTILE_SECRET_KEY`.

## Contact form

It works like the one on hutchingsgallery.com: the page posts to `/api/contact`, and the Worker
drops obvious bots, checks Turnstile and sends through Resend. A message with a link is still
sent, with `[Possible spam]` in the subject. To switch it on: set the four secrets, put the
Turnstile site key in `turnstileSiteKey` in `hugo.toml`, and set `contactFormLive = true`.

## Deployment

The site is a Cloudflare Worker with static assets, like hutchingsgallery.com. Cloudflare builds
from this repo and deploys on each push to `main`. `wrangler.jsonc` serves `./public`, answers
unknown addresses with the site's own `404.html` and a 404 status, and sends only `/api/*` to the
Worker.

Cloudflare does not read the build command or the Hugo version from the repo. Set them in the
dashboard, under the Worker's Settings > Build:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `hugo --gc --minify` |
| Deploy command | `npx wrangler deploy` (the default) |
| Root directory | leave empty |
| Build variable | `HUGO_VERSION` = `extended_0.162.1` |

The build variable is required: Cloudflare's default Hugo (0.147.7 in December 2026) is too old and
the build fails. To move to a newer Hugo, build and check the site with it locally, then change the
variable and the version under "Run it".

To check the deployment without publishing anything, run `hugo --gc --minify`, then
`npx wrangler@latest deploy --dry-run`, or `npx wrangler@latest dev` to browse it locally. Current
wrangler needs Node 22.19 or later.

## Going live

1. Get Richard and Amy's approval.
2. In Cloudflare, connect this repo as a Worker named `hutchingsphotography`, with the settings
   under "Deployment".
3. Copy the domain's existing mail (MX and TXT) records before moving its DNS to Cloudflare.
4. Switch on the contact form, as above, and send a test message.
5. Turn on Web Analytics and AI crawler blocking in the Cloudflare dashboard.
6. Set `launched = true` in `hugo.toml`. Until then every page asks search engines not to list it.

## License

See `LICENSE`. Site code is MIT; text and images are all rights reserved.
