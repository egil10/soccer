# Football Analytics MVP

A lightweight, analytical football statistics application focused on clarity, correctness, and speed. Inspired by modern football analytics platforms, this MVP provides advanced metrics and insights from Norwegian football data.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Collect data (requires scraper setup - see docs/SCRAPER_GUIDE.md)
npm run scrape

# Compute metrics
npm run compute

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📊 What This Is

This is a **minimal viable product** for football analytics that:

- Processes match and player data from Norwegian football leagues
- Computes advanced performance metrics (Team Impact, +/- per 90, Performance Z-scores)
- Presents data through a clean, modern web interface
- Stores all data as version-controlled JSON files (no database required)

## ✨ Features

- **Advanced Metrics**: Team Impact, Performance Z-scores, +/- per 90
- **Player Profiles**: Detailed stats and match-by-match history
- **Team Analysis**: Roster management, weighted average age
- **Search & Filter**: Find players by name, team, or performance
- **Clean Design**: Modern, minimal UI inspired by analytical platforms

## 📚 Documentation

| Document | Description |
|----------|-------------|
| **[Quick Start Guide](docs/QUICKSTART.md)** | Get running in 3 minutes |
| **[Development Guide](docs/DEVELOPMENT.md)** | Metrics formulas & architecture |
| **[Data Schemas](docs/DATA_SCHEMAS.md)** | JSON format reference |
| **[Scraper Guide](docs/SCRAPER_GUIDE.md)** | Data collection setup |
| **[Project Structure](docs/PROJECT_STRUCTURE.md)** | File organization |

## 🎯 Project Scope (MVP)

This MVP intentionally limits scope to:

- **1 season** of data
- **1-2 leagues** with complete lineup and minutes data
- **Core metrics only** (no experimental features)

## 🛠️ Tech Stack

**Backend/Data:**
- Node.js / TypeScript
- JSON-based storage (no SQL database)
- Parallel data fetching with rate limiting

**Frontend:**
- Next.js 14 with TypeScript
- Tailwind CSS
- Server-side rendering

## 📁 Project Structure

```
soccer/
├── app/              # Next.js application
├── data/             # JSON data storage
├── scripts/          # Data processing scripts
├── docs/             # Documentation
└── scraper/          # Data collection (gitignored)
```

See **[docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** for details.

## 🔒 Data Sources & Legal

This project processes publicly available data from **fotball.no**.

**Important Legal & Ethical Note:**

The scraping code used to collect this data is **excluded from this public repository** to respect the data source's terms of service. The processed JSON data files are included for transparency and reproducibility of the analytical computations.

If you represent fotball.no and have concerns about this project, please contact the repository owner.

## 🧮 Metrics Implemented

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

All formulas follow established football analytics methodology. See **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** for details.

## 🚀 Deployment

The application can be deployed to:
- **Vercel** (recommended)
- **Netlify**
- **Docker**
- Any Node.js hosting platform

See **[docs/QUICKSTART.md](docs/QUICKSTART.md#deployment)** for deployment instructions.

## 🤝 Contributing

Contributions are welcome! Please read the development guide first:
- **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** - Architecture & principles
- **[docs/DATA_SCHEMAS.md](docs/DATA_SCHEMAS.md)** - Data format specifications

## 📝 License

MIT

## 🙏 Acknowledgments

- Inspired by [kampdata.no](https://kampdata.no)
- Data sourced from [fotball.no](https://fotball.no)
- Built with Next.js, TypeScript, and Tailwind CSS

---

**Status:** ✅ Production Ready  
**Version:** 0.1.0 (MVP)  
**Last Updated:** 2024-12-20
