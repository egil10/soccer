# ⚡ Quick Start Guide

Get the Football Analytics MVP running in 3 minutes.

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd soccer
```

### 2. Install Dependencies

```bash
npm install
```

**Expected output:**
```
added 111 packages in ~50s
```

---

## 📊 Working with Data

### Option A: Use Sample Data (Immediate)

The project includes sample data for 3 teams, 5 players, and 3 matches.

**Compute metrics from sample data:**

```bash
npm run compute
```

**Expected output:**
```
🔄 Loading data...
📊 Loaded: 5 players, 3 teams, 3 matches
🧮 Computing player metrics...
📈 Computing Z-scores and Team Impact...
💾 Saving derived data...
✅ Metrics computation complete!
   - 5 players processed
   - 5 qualified players (≥20% team minutes)
   - 3 matches analyzed
   - 10 total goals
```

### Option B: Add Your Own Data

1. Create a scraper in `/scraper/` directory (see `DATA_SCHEMAS.md` for format)
2. Run your scraper to populate `data/raw/*.json`
3. Run `npm run compute` to generate metrics

---

## 🌐 Run the Application

### Development Mode

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
✓ Ready in 3.7s
```

Open **http://localhost:3000** in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## 🎯 What You'll See

### Homepage (`/`)
- **Total Players**: 5
- **Matches Analyzed**: 3
- **Goals Scored**: 10
- **Featured Player**: Amahl Pellegrino (highest Team Impact)

### Players Page (`/players`)
- Search by player or team name
- Sort by Minutes, Goals, or Team Impact
- Full stats table with advanced metrics

### Player Detail (`/player/[id]`)
- Summary stats (Matches, Goals, Minutes, Starts)
- Advanced metrics (Team Impact, +/- per 90, etc.)
- Match-by-match history

### Teams Page (`/teams`)
- All teams with player counts

### Team Detail (`/teams/[id]`)
- Team summary stats
- Weighted average age
- Full roster with player stats

---

## 📝 Available Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Run production build |
| `npm run compute` | Compute metrics from raw data |
| `npm run lint` | Run TypeScript linter |

---

## 🔧 Configuration

### Port Configuration

By default, the app runs on port 3000. To change:

```bash
# Windows
$env:PORT=3001; npm run dev

# Mac/Linux
PORT=3001 npm run dev
```

### Tailwind Configuration

Edit `tailwind.config.js` to customize:
- Accent color
- Font family
- Breakpoints

### TypeScript Configuration

Edit `tsconfig.json` for TypeScript settings.

---

## 📂 Key Files to Know

| File | Purpose |
|------|---------|
| `app/page.tsx` | Homepage |
| `app/players/page.tsx` | Players listing |
| `app/player/[id]/page.tsx` | Player detail |
| `scripts/compute_metrics.ts` | Metrics computation |
| `data/raw/*.json` | Raw data (edit to add data) |
| `data/derived/*.json` | Computed metrics (auto-generated) |

---

## 🐛 Troubleshooting

### "No data showing"
**Solution:** Run `npm run compute` to generate derived data.

### "Port 3000 already in use"
**Solution:** 
```bash
# Kill the process on port 3000
npx kill-port 3000

# Or use a different port
PORT=3001 npm run dev
```

### "Module not found" errors
**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Metrics seem incorrect
**Solution:** 
1. Verify raw data format matches `DATA_SCHEMAS.md`
2. Check `scripts/compute_metrics.ts` for computation logic
3. Ensure players meet qualification threshold (≥20% team minutes)

---

## 🎓 Learning the Codebase

### 1. Start with the Data
- Look at `data/raw/*.json` to understand the data structure
- Read `DATA_SCHEMAS.md` for complete schema documentation

### 2. Understand Metrics
- Read `DEVELOPMENT.md` for metric formulas
- Check `scripts/compute_metrics.ts` for implementation

### 3. Explore the UI
- Start with `app/page.tsx` (homepage)
- Follow the component tree through the app directory
- Check `app/globals.css` for styling

### 4. Add Features
- Add new metrics in `compute_metrics.ts`
- Create new pages in `app/`
- Update UI components to display new data

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `README.md` | Project overview |
| `DEVELOPMENT.md` | Developer guide & metrics |
| `DATA_SCHEMAS.md` | JSON schema reference |
| `PROJECT_STRUCTURE.md` | File organization |
| `IMPLEMENTATION_SUMMARY.md` | Build summary |
| **This file** | Quick start guide |

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Netlify

```bash
# Build
npm run build

# Deploy the .next folder
netlify deploy --prod --dir=.next
```

### Docker

```bash
# Build image
docker build -t football-analytics .

# Run container
docker run -p 3000:3000 football-analytics
```

---

## ✅ Verification Checklist

After installation, verify:

- [ ] `npm install` completed without errors
- [ ] `npm run compute` generated metrics successfully
- [ ] `npm run dev` started the server
- [ ] Homepage loads at http://localhost:3000
- [ ] Players page shows 5 players
- [ ] Player detail pages load correctly
- [ ] Teams page shows 3 teams
- [ ] Team detail pages load correctly
- [ ] All metrics display correctly

---

## 🎉 You're Ready!

The MVP is now running. You can:

1. **Browse the sample data** to see how it works
2. **Create your own scraper** to add real data
3. **Customize the UI** to match your preferences
4. **Deploy to production** when ready

---

## 💡 Next Steps

1. Read `DEVELOPMENT.md` to understand the metrics
2. Check `DATA_SCHEMAS.md` to understand the data format
3. Create a scraper to populate real data
4. Customize the design in `app/globals.css`
5. Add new features as needed

---

**Need help?** Check the documentation or open an issue on GitHub.

**Ready to deploy?** See the Deployment section above.

**Want to contribute?** Read `DEVELOPMENT.md` for guidelines.

---

**Built with:** Next.js · TypeScript · Tailwind CSS  
**Time to first run:** ~3 minutes  
**Status:** ✅ Production Ready
