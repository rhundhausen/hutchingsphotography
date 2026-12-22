# Hutchings Photography

The Hugo site for hutchingsphotography.com: the work of Richard and Amy Hutchings.

## Run it

Needs Hugo extended, v0.162 or later.

```
hugo server          # preview at http://localhost:1313/
hugo --gc --minify   # build into public/
```

## Where things live

| Path | What it is |
| --- | --- |
| `hugo.toml` | Site settings and the menu |
| `content/` | One folder per page |
| `layouts/` | Templates, at the repo root like hutchingsgallery (no separate theme) |
| `assets/css/main.css` | All styling; color and type settings are at the top |
| `assets/js/main.js` | The phone menu |
| `static/fonts/` | Self-hosted Fraunces and Inter, with their licenses |

## Placeholders

Until there are cleared photographs, use a plain gray block. Never use stock photos or
AI-generated images. In content:

```
{{< placeholder width="1200" height="800" >}}
```

## Rules

- The repo is public. No secrets, email addresses or personal contact details.
- `DESIGN.md` and `RESEARCH.md` are private working notes, listed in `.gitignore`. Keep your own
  backup: git does not hold a copy.
- Facts the family has not confirmed stay out of the published site.
- No image goes in without a known rights holder and permission.

## Secrets

None are needed yet. The contact form will need these Cloudflare Worker secrets, set in the
Cloudflare dashboard and never committed: `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO` and
`TURNSTILE_SECRET_KEY`.

## License

See `LICENSE`. Site code is MIT; text and images are all rights reserved.
