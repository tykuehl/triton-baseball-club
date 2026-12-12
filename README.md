# Tritons Baseball Club

Static site for Tritons Baseball Club in Tumwater, WA, published with GitHub Pages at [https://tritonsbaseballclub.com/](https://tritonsbaseballclub.com/).

There is no build step. `index.html`, `styles.css`, `script.js`, and `assets/` are served as-is. Paths are relative, so styles, scripts, images, and data resolve from the site root.

## Enable GitHub Pages

1. Open this repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to `main` and **Folder** to `/ (root)`.
5. Save.

GitHub publishes the `main` branch root. `.nojekyll` tells Pages to skip Jekyll. The root `CNAME` file sets the custom domain to `tritonsbaseballclub.com`. After the setting is saved, the site is available at the URL above (the first deploy can take a minute).

## Preview locally

From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/).

## Pages

- `index.html` — home: philosophy preview, Spring 2027 teams, rosters, key dates, gear preview, contact
- `philosophy.html` — full club philosophy
- `schedule.html` — tournaments, games, and final scores
- `trophy-case.html` — championship banners and Tournament MVP / All-Tournament awards, rendered from `data/trophy-case.json`
- `records.html` — combined Spring 2027 record and team standings
- `gear.html` — uniform and hat gallery, fan gear, store placeholder
- `404.html` — missing-page fallback

## Sync the GameChanger schedule

Game times stay in `data/schedule.json`. A GitHub Action refreshes that file every 6 hours, and you can run it by hand. The private calendar links are Actions secrets. They are not stored in this repository.

After this branch is on `main`:

1. Open **Settings → Secrets and variables → Actions → New repository secret**.
2. Add these three secrets. Paste each team’s GameChanger ICS link (`webcal://` or `https://`) as the value.

| Secret | Team |
| --- | --- |
| `GC_ICS_10U` | 10U Tritons |
| `GC_ICS_11U` | 11U Tritons |
| `GC_ICS_12U` | 12U Tritons |

3. Open **Actions → Sync GameChanger schedule → Run workflow**.

The workflow reads those secrets, updates `data/schedule.json`, and commits only when the file changed. The same run also refreshes each team’s Spring 2027 win-loss-tie record from GameChanger’s public team page, and matches public game results onto scheduled games. No secret is needed for records or scores. Rosters are not imported. The combined record is on `records.html`.

## Contact form

The contact form posts to [FormSubmit](https://formsubmit.co). The address is only in the form `action`, not shown on the page. The first time a test message is submitted on the live site, FormSubmit emails that inbox a one-click activation link. Open that link to turn on delivery. After activation, FormSubmit provides a random hash token. You can replace the email in the form `action` with `https://formsubmit.co/` followed by that token.

## Turn on the team store

When the online store is ready, set one line in `script.js`:

```js
const TEAM_STORE_URL = "https://example.com/your-store";
```

Use an `http` or `https` URL. The shop button appears on the home gear section and on `gear.html`, and the “Online Team Store — Opening Soon” banner hides. Do not add prices or a checkout form on these pages.

## Editing rosters

Spring 2027 rosters live in `index.html` under Teams. Each row is a jersey number and a player name.

Do not add ages, uniform sizes, pick-up notes, home addresses, or personal phone numbers. Bennett Vogt is listed on 11U only.

Certificate of Insurance requests go through the contact form. Choose the Certificate of Insurance topic, or use the button on the Tournament Directors card.

## Fonts

Oswald and Barlow are self-hosted in `assets/fonts/` under the SIL Open Font License. See `assets/fonts/OFL-oswald.txt` and `assets/fonts/OFL-barlow.txt`.

## Add a championship banner or tournament award

Edit `data/trophy-case.json`. The `_readme`, `_banner_example`, and `_honor_example` keys at the top show every field. Add an object to `banners` for a team title or to `honors` for an individual award (Tournament MVP, All-Tournament Team, and so on), save a web-sized photo (about 1200px wide JPEG) in `assets/trophy/`, and commit. The Trophy Case page rebuilds itself from the file.
