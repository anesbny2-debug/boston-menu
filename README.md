# BOSTON — Fast Food Menu Website

A fully static, dark-themed, mobile-first online menu built with plain
HTML, CSS, and vanilla JavaScript. Free to host on GitHub Pages — no
backend, no build step, no frameworks.

## Files

| File          | Purpose                                                             |
|---------------|----------------------------------------------------------------------|
| `index.html`  | Page structure only. No hardcoded menu items.                       |
| `style.css`   | All styling — dark theme, layout, animations, responsiveness.       |
| `script.js`   | Fetches `data.json`, builds category tabs + item cards, handles search & filtering. |
| `data.json`   | **The only file you need to edit** to change menu content.          |
| `images/`     | Put your food photos here.                                          |

## How to add / edit / remove a menu item

Open `data.json` and edit the `items` array. Each item looks like this:

```json
{
  "id": "pz-004",
  "category": "pizzas",
  "name": "Your New Pizza",
  "description": "Short list of ingredients or a tasty description.",
  "price": 990,
  "image": "images/your-photo.jpg",
  "badge": "New"
}
```

- `category` must match one of the `id` values in the `categories` array
  (`pizzas`, `burgers`, `tacos`, `drinks`, `desserts`) — or a new category
  you've added there.
- `image` can be left as `""` (empty string) if you don't have a photo yet.
  The card will automatically show a stylish placeholder instead of a
  broken image.
- `badge` is optional. Leave it as `""` to show no badge, or use values
  like `"New"`, `"Best Seller"`, `"Spicy"` (spicy gets a red badge style,
  everything else gets a gold one).
- `price` is a plain number (no commas/currency) — it's formatted and
  labeled "DA" automatically.

## How to add a whole new category

Add a new entry to the `categories` array in `data.json`:

```json
{ "id": "wraps", "label": "Wraps", "icon": "🌯" }
```

A new filter tab appears automatically — no HTML or JS editing required.

## Running locally

Because the site uses `fetch()` to load `data.json`, opening `index.html`
directly via `file://` will fail in most browsers (CORS restriction on
local files). Serve it with any simple local server, for example:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Create a new GitHub repository and push these files to the root of the
   `main` branch (or a `docs/` folder — your choice).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to "Deploy from a
   branch," pick `main` and the `/ (root)` folder.
4. Save — GitHub gives you a live URL within a minute or two
   (`https://<your-username>.github.io/<repo-name>/`).

No further configuration is needed — everything is static.

## Customizing branding

- Restaurant name and tagline: edit the `restaurant` object at the top of
  `data.json`.
- Colors, fonts, spacing: all defined as CSS custom properties at the top
  of `style.css` (`:root { ... }`) — change a value once, it updates
  everywhere.
- "Find Us" button: currently shows a placeholder alert. Replace the
  `href="#"` on `#locationBtn` in `index.html` with a real Google Maps
  link (and remove the click handler in `script.js` if you do).
