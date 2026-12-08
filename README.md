# Interface Studios website

Your original site, upgraded. Plain HTML, CSS and JavaScript with nothing to build.

## 1. See it in VS Code
1. Unzip, then **File > Open Folder** and pick `interface-studios-final`.
2. Install the **Live Server** extension.
3. Click **Go Live** (bottom right).

Do not double-click the HTML files: styles and links will not load that way.

## 2. What is where
| File | What it does |
|---|---|
| `public/index.html` | Home page |
| `public/about/`, `services/`, `work/`, `contact/`, `privacy/` | One `index.html` per page |
| `public/404.html` | Wrong-address page |
| `public/css/style.css` | Your styles; additions are under "NEW IN THIS VERSION" |
| `public/js/main.js` | Your script; additions are under "NEW FEATURES" |
| `public/js/config.js` | Google Analytics ID |
| `public/assets/` | Logo, fonts, website previews, share image |
| `brand/` | Your other logo files. Not published |

The header and footer are repeated in each page. Use **Search across files**
(Ctrl+Shift+H) to change them everywhere.

## 3. Everyday changes
- **Link a niche design:** in `public/work/index.html`, put the address inside `data-link=""`.
- **Replace a preview:** overwrite `public/assets/work/NAME.webp` (800 wide, tall full-page
  screenshot) and `NAME-m.webp` (360 x 720 phone screenshot).
- **Transition speed:** the `700` in `setTimeout` in `main.js` and the `.page` / `.t-core`
  times in `style.css`.

## 4. Put it live on Cloudflare (Netlify stays untouched)
This uses **Cloudflare Workers** static files, which Cloudflare recommends over Pages for new sites.

1. In your GitHub organisation create an **empty** repository, e.g. `interface-studios-website`.
2. In the VS Code terminal:
   ```
   git init
   git add .
   git commit -m "New website"
   git branch -M main
   git remote add origin https://github.com/YOUR-ORG/interface-studios-website.git
   git push -u origin main
   ```
3. Cloudflare dashboard > **Workers & Pages** > **Create** > import that repository.
4. Project name `interface-studios`, build command empty, deploy command `npx wrangler deploy`.
5. Copy your live address, like `https://interface-studios.something.workers.dev`.
6. **Do not skip:** search across files for
   `https://interface-studios.interface-studios-za.workers.dev`
   and replace all with your real address (no slash at the end).
7. `git add .`, `git commit -m "Set live address"`, `git push`.

## 5. Google Search Console
1. https://search.google.com/search-console > add a **URL prefix** property with your address.
2. Choose **HTML tag** and paste it into `public/index.html` under the
   `GOOGLE SEARCH CONSOLE` comment. Push, wait for the deploy, press **Verify**.
3. **Sitemaps** > submit `sitemap.xml`.
4. **URL inspection** > your home page > **Request indexing**.

## 6. Google Analytics
Create a property and Web data stream at https://analytics.google.com, paste the `G-` ID into
`public/js/config.js`, push, visit the site, press **Accept** and check **Realtime**.

## 7. After launch
- Create a **Google Business Profile** (service-area business, Durban).
- Test the live address at https://pagespeed.web.dev
- Add real projects and real reviews as you get them.
- Indexing takes days to weeks and ranking is never guaranteed.

## 8. Good to know
- Business names in the previews are made up. Search them before relying on them.
- The privacy policy is a starting point, not legal advice.
- When you buy a domain, add it in Cloudflare, repeat step 4.6 and add it to Search Console.
