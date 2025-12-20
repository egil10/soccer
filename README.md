# Football Analytics MVP

A lightweight, analytical football statistics application focused on clarity, correctness, and speed. Inspired by modern football analytics platforms, this MVP provides advanced metrics and insights from Norwegian football data.

## What This Is

This is a **minimal viable product** for football analytics that:

- Processes match and player data from Norwegian football leagues
- Computes advanced performance metrics (Team Impact, +/- per 90, Performance Z-scores)
- Presents data through a clean, modern web interface
- Stores all data as version-controlled JSON files (no database required)

## Data Sources

This project processes publicly available data from **fotball.no**, including:

- Match results and lineups
- Player statistics (goals, minutes, appearances)
- Team rosters and compositions

**Important Legal & Ethical Note:**

The scraping code used to collect this data is **excluded from this public repository** to respect the data source's terms of service. The processed JSON data files are included for transparency and reproducibility of the analytical computations.

If you represent fotball.no and have concerns about this project, please contact the repository owner.

## Project Scope (MVP)

This MVP intentionally limits scope to:

- **1 season** of data
- **1-2 leagues** with complete lineup and minutes data
- **Core metrics only** (no experimental features)

## Tech Stack

**Backend/Data Processing:**
- Node.js / TypeScript
- JSON-based data storage (no SQL database)

**Frontend:**
- Next.js with TypeScript
- Tailwind CSS
- Modern, minimal design aesthetic

## Data Structure

All data is stored in `/data/` as JSON files:

```
/data/
  ├─ raw/           # Raw scraped data (minimal processing)
  ├─ processed/     # Normalized, cleaned data
  └─ derived/       # Computed metrics and aggregations
```

## Metrics Implemented

**Basic Stats:**
- Matches played, Goals, Minutes
- Starts vs. substitute appearances
- Goals per match, Minutes per match

**Advanced Metrics:**
- On-pitch goal difference
- +/- per 90 minutes
- Minutes-weighted team age
- Team Impact (Performance Z + Minutes Z)
- Player qualification threshold (≥20% of team minutes)

All formulas follow established football analytics methodology.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Running the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Data Processing

To recompute metrics from existing JSON data:

```bash
npm run compute
```

**Note:** The scraping code is not included in this repository.

## Project Structure

```
/
├─ app/              # Next.js app directory
├─ components/       # React components
├─ data/             # JSON data files (committed)
├─ scripts/          # Metric computation scripts
├─ public/           # Static assets
├─ styles/           # Global styles
└─ scraper/          # Scraping code (gitignored)
```

## Engineering Principles

- **Deterministic:** All computations are reproducible
- **Transparent:** All data and formulas are visible
- **Simple:** No hidden state, no magic globals
- **Correct:** Metrics follow established definitions

## License

MIT

## Contact

For questions or concerns, please open an issue on this repository.
