# 📚 Documentation Index

Complete documentation for the Football Analytics MVP.

---

## 🚀 Getting Started

Start here if you're new to the project:

1. **[Quick Start Guide](QUICKSTART.md)** - Get running in 3 minutes
2. **[Scraper Guide](SCRAPER_GUIDE.md)** - Set up data collection
3. **[Development Guide](DEVELOPMENT.md)** - Understand the architecture

---

## 📖 Documentation

### Core Documentation

| Document | Description | Audience |
|----------|-------------|----------|
| **[Quick Start](QUICKSTART.md)** | Installation and first run | Everyone |
| **[Development Guide](DEVELOPMENT.md)** | Architecture, metrics, principles | Developers |
| **[Data Schemas](DATA_SCHEMAS.md)** | JSON format specifications | Developers |
| **[Scraper Guide](SCRAPER_GUIDE.md)** | Data collection setup | Data Engineers |
| **[Project Structure](PROJECT_STRUCTURE.md)** | File organization | Developers |
| **[Project Overview](PROJECT_OVERVIEW.md)** | Comprehensive project summary | Everyone |
| **[Production Data Summary](PRODUCTION_DATA_SUMMARY.md)** | Data generation details | Developers |
| **[Cleanup Summary](CLEANUP_SUMMARY.md)** | Repository reorganization | Developers |

### Additional Resources

- **[Main README](../README.md)** - Project overview
- **[Implementation Summary](IMPLEMENTATION_SUMMARY.md)** - Build summary

---

## 🎯 Quick Links by Task

### I want to...

**...get the app running**
→ [Quick Start Guide](QUICKSTART.md)

**...collect data**
→ [Scraper Guide](SCRAPER_GUIDE.md)

**...understand the metrics**
→ [Development Guide](DEVELOPMENT.md#metrics-explained)

**...add a new feature**
→ [Development Guide](DEVELOPMENT.md#adding-new-metrics)

**...understand the data format**
→ [Data Schemas](DATA_SCHEMAS.md)

**...deploy to production**
→ [Quick Start Guide](QUICKSTART.md#deployment)

**...find a specific file**
→ [Project Structure](PROJECT_STRUCTURE.md)

---

## 📊 Documentation Structure

```
docs/
├── README.md                    # This file
├── QUICKSTART.md               # 3-minute setup guide
├── DEVELOPMENT.md              # Developer guide
├── DATA_SCHEMAS.md             # JSON specifications
├── SCRAPER_GUIDE.md            # Data collection
├── PROJECT_STRUCTURE.md        # File organization
└── IMPLEMENTATION_SUMMARY.md   # Build summary
```

---

## 🔄 Typical Workflow

### First Time Setup

1. Read **[Quick Start](QUICKSTART.md)**
2. Run `npm install`
3. Run `npm run scrape` (or use sample data)
4. Run `npm run compute`
5. Run `npm run dev`

### Development Workflow

1. Read **[Development Guide](DEVELOPMENT.md)**
2. Make changes to code
3. Test locally with `npm run dev`
4. Re-compute metrics if data changed: `npm run compute`
5. Build for production: `npm run build`

### Data Update Workflow

1. Read **[Scraper Guide](SCRAPER_GUIDE.md)**
2. Run `npm run scrape`
3. Run `npm run compute`
4. Verify data in the app

---

## 🎓 Learning Path

### Beginner

1. **[Quick Start](QUICKSTART.md)** - Get it running
2. **[Project Structure](PROJECT_STRUCTURE.md)** - Understand the layout
3. **[Data Schemas](DATA_SCHEMAS.md)** - See the data format

### Intermediate

1. **[Development Guide](DEVELOPMENT.md)** - Learn the architecture
2. **[Scraper Guide](SCRAPER_GUIDE.md)** - Implement data collection
3. Explore the codebase

### Advanced

1. Customize metrics in `scripts/compute_metrics.ts`
2. Add new pages to the app
3. Optimize performance
4. Deploy to production

---

## 🛠️ Maintenance

### Keeping Documentation Updated

When making changes:

- **Code changes** → Update [Development Guide](DEVELOPMENT.md)
- **Data format changes** → Update [Data Schemas](DATA_SCHEMAS.md)
- **New features** → Update [Quick Start](QUICKSTART.md)
- **File structure changes** → Update [Project Structure](PROJECT_STRUCTURE.md)

---

## 💡 Tips

- **Start with Quick Start** - Don't skip the basics
- **Use the index** - Find what you need quickly
- **Read relevant sections** - Don't read everything at once
- **Refer back often** - Keep docs open while coding

---

## 📝 Contributing to Documentation

To improve these docs:

1. Identify what's unclear or missing
2. Make changes to the relevant markdown file
3. Update this index if adding new docs
4. Submit a pull request

**Documentation principles:**
- Clear and concise
- Code examples where helpful
- Organized with headers
- Links between related docs

---

## 🔍 Search Tips

Can't find what you need?

1. **Check this index** - Quick links by task
2. **Use file search** - Search all `.md` files
3. **Check code comments** - Look in the source files
4. **Read the main README** - High-level overview

---

## ✅ Documentation Checklist

Before deploying or sharing:

- [ ] All docs are up to date
- [ ] Code examples work
- [ ] Links are not broken
- [ ] Formatting is consistent
- [ ] No sensitive information included

---

**Last Updated:** 2024-12-20  
**Version:** 0.1.0 (MVP)  
**Status:** ✅ Complete
