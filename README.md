# NYC Housing Sales Analysis Dashboard

Interactive React dashboard analyzing 34,439 NYC property transactions: borough
comparisons, price drivers, top zip codes, a full-city map, and an AI
"Building Finder" that recommends real records from the dataset.

## Quick Start

```bash
npm install
cp .env.example .env.local   # then put your own keys in .env.local
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

### API keys

Two tabs need keys, set in `.env.local` (gitignored):

| Variable | Used by | Where to get it |
|---|---|---|
| `VITE_OPENAI_API_KEY` | Building Finder AI (OpenAI `gpt-6-luna`) | platform.openai.com → API keys (the account needs credit) |
| `VITE_GOOGLE_MAPS_API_KEY` | Building Map and the Finder's mini-map | Google Cloud console → Maps JavaScript API. If the key has a website restriction it must allow `http://localhost:5173/*` |

The other five tabs work without any key. Restart `npm run dev` after editing
`.env.local`.

Vite inlines `VITE_*` variables into the browser bundle, so anyone who can
load the page can read both keys. That is acceptable for a local demo only. A
deployed version should send OpenAI requests through a server-side proxy and
restrict the Maps key by HTTP referrer.

## Tabs

- **Overview** — KPIs, price distribution, volume by borough, age vs price,
  plus six static analysis charts.
- **Building Finder AI** — describe what you want in plain English. A
  rule-based parser (`filterBuildingsForQuery` in `src/App.jsx`) filters the
  34K records, at most 30 candidates go to the model as JSON along with a
  plain-English list of the filters that were applied, and the IDs the model
  cites are mapped back to real records and pinned on a mini-map. The model
  name is `OPENAI_MODEL` near the top of the Finder code.
- **Building Map** — every geocoded sale on Google Maps, colored by borough
  and sized by price; click a dot for details and a reverse-geocoded address
  (OpenStreetMap Nominatim).
- **Boroughs / Price Factors / Neighborhoods / Key Insights** — charts and
  written findings.

## Where the numbers come from

- The chart arrays at the top of `src/App.jsx` are precomputed aggregates of
  `public/buildings.csv`; they are not recalculated in the browser. The Map
  and the Finder read the CSV directly.
- The six images on the Overview tab are generated from the same CSV by
  `analysis/make_charts.py`:

  ```bash
  pip install pandas matplotlib
  python analysis/make_charts.py
  ```

## Known data issue

`buildings.csv` joins sale records to building records. It carries two borough
columns: `borough_x` (from the sale record) and `borough_y` (from the building
record). They disagree on 9,144 of 34,439 rows (26.6%). Zip codes agree with
`borough_x` on 99.9% of rows, so the mismatched rows most likely pair a sale
price with the details and coordinates of a different building that shares the
same block and lot numbers in another borough.

What this means here:

- Borough figures use `borough_y`. On the 25,295 rows where both columns agree,
  the main findings hold (Brooklyn's median, $1.05M, still tops Manhattan's
  $875K; Queens still has the most sales), but individual numbers shift.
- About a quarter of map dots and Finder candidates combine a price from one
  borough with a building located in another.
- Correlations with sale price are weaker on the full file (max |r| = 0.14)
  than on the consistent rows (0.19).

## Other limitations

- The Finder's answer text is not checked against the data; only the map pins
  are guaranteed to be real records.
- The query parser is keyword- and regex-based, so unusual phrasing can be
  missed.
- No automated tests.

## Requirements

- Node.js 18+ and npm
