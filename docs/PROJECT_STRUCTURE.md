# 📂 Project Structure

```
soccer/
│
├── 📄 README.md                      # Main project documentation
├── 📄 DEVELOPMENT.md                 # Developer guide & metrics formulas
├── 📄 DATA_SCHEMAS.md                # Complete JSON schema reference
├── 📄 IMPLEMENTATION_SUMMARY.md      # Build summary & status
│
├── 📄 package.json                   # Dependencies & scripts
├── 📄 tsconfig.json                  # TypeScript configuration
├── 📄 tailwind.config.js             # Tailwind CSS configuration
├── 📄 postcss.config.js              # PostCSS configuration
├── 📄 next.config.js                 # Next.js configuration
├── 📄 .gitignore                     # Git ignore rules (scraper excluded)
│
├── 📁 app/                           # Next.js app directory (pages & components)
│   ├── 📄 globals.css               # Global styles (ultra-clean design)
│   ├── 📄 layout.tsx                # Root layout with navigation
│   ├── 📄 page.tsx                  # Homepage (stats overview)
│   │
│   ├── 📁 players/                  # Players listing page
│   │   ├── 📄 page.tsx             # Server component (data loading)
│   │   └── 📄 PlayersClient.tsx    # Client component (search & sort)
│   │
│   ├── 📁 player/                   # Individual player pages
│   │   └── 📁 [id]/                # Dynamic route
│   │       └── 📄 page.tsx         # Player detail page
│   │
│   ├── 📁 teams/                    # Teams listing page
│   │   ├── 📄 page.tsx             # Teams grid view
│   │   └── 📁 [id]/                # Dynamic route
│   │       └── 📄 page.tsx         # Team detail page
│   │
│   └── 📄 favicon.ico               # Site favicon
│
├── 📁 data/                          # All data storage (JSON only)
│   │
│   ├── 📁 raw/                      # Raw scraped data
│   │   ├── 📄 teams.json           # Team data (3 teams)
│   │   ├── 📄 players.json         # Player data (5 players)
│   │   ├── 📄 matches.json         # Match data (3 matches)
│   │   └── 📄 player_match_stats.json  # Player performance per match
│   │
│   ├── 📁 processed/                # Normalized/cleaned data
│   │   ├── 📄 teams.json           # Processed teams
│   │   └── 📄 players.json         # Processed players
│   │
│   └── 📁 derived/                  # Computed metrics
│       ├── 📄 player_stats.json    # All computed player metrics
│       └── 📄 league_summary.json  # League-wide summary stats
│
├── 📁 scripts/                       # Data processing scripts
│   └── 📄 compute_metrics.ts        # Metrics computation engine
│                                     # (Team Impact, Z-scores, +/- per 90)
│
├── 📁 scraper/                       # ⚠️ GITIGNORED - Not in repository
│   └── 📄 README.md                 # Scraper documentation (if created locally)
│
├── 📁 public/                        # Static assets (images, fonts, etc.)
│
├── 📁 node_modules/                  # Dependencies (auto-generated)
│
└── 📁 .next/                         # Next.js build output (auto-generated)
```

---

## 📊 File Count Summary

| Category | Count | Notes |
|----------|-------|-------|
| **Pages** | 5 | Home, Players, Player Detail, Teams, Team Detail |
| **Components** | 1 | PlayersClient (search/sort) |
| **Data Files** | 8 | 4 raw + 2 processed + 2 derived |
| **Scripts** | 1 | Metrics computation |
| **Config Files** | 5 | Next.js, TypeScript, Tailwind, PostCSS, package.json |
| **Documentation** | 4 | README, DEVELOPMENT, DATA_SCHEMAS, IMPLEMENTATION_SUMMARY |

**Total Project Files:** ~20 (excluding node_modules and build artifacts)

---

## 🎯 Key Directories Explained

### `/app/` - Frontend Application
All Next.js pages and components. Uses the App Router (Next.js 14).

**Structure:**
- Server components for data loading (default)
- Client components for interactivity (marked with `'use client'`)
- Nested routing with `[id]` dynamic segments

### `/data/` - Data Storage
All application data stored as JSON files.

**Flow:**
1. **Raw** → Scraped data (minimal processing)
2. **Processed** → Normalized, cleaned
3. **Derived** → Computed metrics and aggregations

### `/scripts/` - Data Processing
TypeScript scripts for data transformation and metric computation.

**Main Script:**
- `compute_metrics.ts` - Reads raw data, computes all metrics, saves to derived/

### `/scraper/` - Data Collection (Excluded)
**⚠️ This directory is gitignored and not included in the repository.**

If you create a scraper locally, it should:
- Fetch data from fotball.no
- Output to `data/raw/*.json`
- Be idempotent and respectful of rate limits

---

## 🔄 Data Flow

```
┌─────────────┐
│  fotball.no │
└──────┬──────┘
       │
       │ (scraper - local only)
       ▼
┌─────────────────┐
│  data/raw/*.json│
└────────┬────────┘
         │
         │ (npm run compute)
         ▼
┌──────────────────────┐
│ data/derived/*.json  │
└──────────┬───────────┘
           │
           │ (Next.js reads at build/runtime)
           ▼
┌──────────────────┐
│   Web UI Pages   │
└──────────────────┘
```

---

## 🎨 Style Architecture

```
globals.css
├── CSS Variables (colors, spacing)
├── Typography (Inter font, large sizes)
├── Layout Utilities (.container, .section)
├── Components (.card, .btn, .stat-card)
└── Responsive Breakpoints (@media queries)
```

**Design Tokens:**
- `--color-accent`: #2563eb (muted blue)
- `--color-text`: #0a0a0a (near black)
- `--color-text-muted`: #525252 (gray)
- `--color-border`: #e5e5e5 (light gray)
- `--color-bg`: #ffffff (white)

---

## 📦 Dependencies

**Production:**
- `next` (14.0.4) - React framework
- `react` (18.2.0) - UI library
- `react-dom` (18.2.0) - React DOM renderer

**Development:**
- `typescript` (5.3.3) - Type safety
- `tailwindcss` (3.3.6) - Utility CSS
- `tsx` (4.7.0) - TypeScript execution
- `@types/*` - TypeScript definitions

**Total Size:** ~111 packages (including transitive dependencies)

---

## 🚀 Build Output

When you run `npm run build`:

```
.next/
├── cache/              # Build cache
├── server/             # Server-side code
├── static/             # Static assets
└── types/              # Generated TypeScript types
```

**Deployment:** Can be deployed to Vercel, Netlify, or any Node.js host.

---

## 📝 Notes

- All TypeScript files use strict mode
- All data files are committed (except scraper)
- No environment variables required
- No external APIs or services
- Fully self-contained application

---

**Last Updated:** 2024-12-20  
**Project Version:** 0.1.0 (MVP)  
**Status:** ✅ Complete and Functional
