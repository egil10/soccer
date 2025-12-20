# Development Guide

## Project Overview

This is a kampdata-style MVP for football analytics built with:
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Data Storage**: JSON files (no database)
- **Metrics**: Advanced football analytics (Team Impact, Z-scores, +/- per 90)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Data Collection (Scraper)

The scraper code is **excluded from this repository** (see `.gitignore`).

To populate data, you need to create a scraper in the `/scraper/` directory that outputs:
- `data/raw/teams.json`
- `data/raw/players.json`
- `data/raw/matches.json`
- `data/raw/player_match_stats.json`

See the existing JSON files for the expected schema.

### 3. Compute Metrics

After collecting raw data, compute derived metrics:

```bash
npm run compute
```

This script:
- Reads raw JSON data
- Computes all metrics (goals per match, +/- per 90, Team Impact, etc.)
- Saves results to `data/derived/`

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout with nav
│   ├── page.tsx           # Homepage
│   ├── players/           # Players listing
│   ├── player/[id]/       # Individual player page
│   ├── teams/             # Teams listing
│   └── teams/[id]/        # Individual team page
│
├── data/
│   ├── raw/               # Raw scraped data (committed)
│   ├── processed/         # Normalized data
│   └── derived/           # Computed metrics (committed)
│
├── scripts/
│   └── compute_metrics.ts # Metrics computation script
│
├── scraper/               # Scraping code (GITIGNORED)
│
└── public/                # Static assets
```

## Metrics Explained

### Basic Stats
- **Matches Played**: Total appearances
- **Goals**: Total goals scored
- **Minutes**: Total minutes played
- **Starts**: Started matches vs. substitute appearances

### Advanced Metrics

**Goals per Match**
```
Goals / Matches Played
```

**Minutes per Match**
```
Total Minutes / Matches Played
```

**On-Pitch Goal Difference**
```
Sum of (Team Goals For - Team Goals Against) when player was on pitch
```

**+/- per 90**
```
(On-Pitch Goal Difference / Total Minutes) × 90
```

**Performance Z-Score**
```
Z-score of player's +/- per 90 among qualified players
```

**Minutes Z-Score**
```
Z-score of player's total minutes among qualified players
```

**Team Impact**
```
Performance Z + Minutes Z
```

**Qualification Threshold**
- Player must have ≥20% of team's total minutes to be qualified for Team Impact

**Weighted Average Age** (Team metric)
```
Sum(Player Age × Player Minutes) / Sum(Player Minutes)
```

## Design Principles

### Styling
- **White background** with high contrast
- **Black/dark gray text** for readability
- **One accent color** (muted blue: `#2563eb`)
- **Large typography** with generous spacing
- **Minimal motion** (hover fades only)

### Code
- **Deterministic**: All computations are reproducible
- **Transparent**: All data and formulas are visible
- **Simple**: No hidden state, no magic globals
- **Correct**: Metrics follow established definitions

## Data Flow

1. **Scraper** → Collects data from fotball.no → `data/raw/*.json`
2. **Compute Script** → Processes raw data → `data/derived/*.json`
3. **Next.js App** → Reads JSON files → Renders UI

## Adding New Metrics

1. Update the computation in `scripts/compute_metrics.ts`
2. Add the new field to the `DerivedPlayerStat` interface
3. Run `npm run compute` to regenerate derived data
4. Update UI components to display the new metric

## Troubleshooting

### No data showing
- Ensure raw JSON files are populated in `data/raw/`
- Run `npm run compute` to generate derived data
- Check browser console for errors

### Metrics seem incorrect
- Verify raw data schema matches expected format
- Check computation logic in `scripts/compute_metrics.ts`
- Ensure qualification threshold (20% team minutes) is met

### Build errors
- Run `npm install` to ensure dependencies are installed
- Check TypeScript errors with `npm run lint`
- Ensure all JSON files are valid

## Legal & Ethical Notes

- The scraper is excluded from this repository to respect data source terms
- All processed data is committed for transparency
- This project is for educational/analytical purposes
- Consider reaching out to fotball.no for official API access

## Future Enhancements (Out of MVP Scope)

- League tables and standings
- More advanced metrics (xG, possession-adjusted stats)
- Data visualization (charts, graphs)
- Historical season comparisons
- Player comparison tools
- Export functionality (CSV, PDF)

## Support

For issues or questions, please open an issue on the GitHub repository.
