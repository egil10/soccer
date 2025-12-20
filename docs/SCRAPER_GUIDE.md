# 🕷️ Scraper Guide

Complete guide to collecting football data for the analytics MVP.

---

## ⚠️ Important Legal Notice

**This scraper is for educational and personal use only.**

- Respect fotball.no's terms of service
- Respect robots.txt
- Don't overload their servers
- Consider reaching out for official API access
- This code is excluded from the public repository

---

## 🚀 Quick Start

### 1. Install Dependencies

The scraper uses Node.js built-in `fetch` (Node 18+):

```bash
# No additional dependencies needed!
```

### 2. Run the Scraper

```bash
npm run scrape
```

This will:
1. Fetch teams for configured leagues
2. Fetch players for each team (parallel)
3. Fetch matches for the season
4. Fetch player statistics for each match (parallel)

### 3. Compute Metrics

After scraping:

```bash
npm run compute
```

---

## 🔧 Configuration

Edit `scripts/scrape.ts` to configure:

```typescript
const CONFIG = {
  // Season to scrape
  SEASON: 2024,
  
  // Leagues to include
  LEAGUES: ['eliteserien', 'obosligaen'],
  
  // Parallel processing
  MAX_CONCURRENT_REQUESTS: 5,
  REQUEST_DELAY_MS: 200,
};
```

### Recommended Settings

| Setting | Development | Production |
|---------|-------------|------------|
| `MAX_CONCURRENT_REQUESTS` | 3 | 5 |
| `REQUEST_DELAY_MS` | 500 | 200 |

**Note:** Be conservative with these settings to avoid overloading the server.

---

## 🏗️ Architecture

### Parallel Processing

The scraper uses a custom parallel processing engine:

```typescript
await parallelMap(
  items,
  async (item) => {
    // Process item
  },
  concurrency: 5
);
```

**Features:**
- Concurrent request limiting
- Automatic rate limiting
- Progress tracking
- Error handling per item

### Rate Limiting

Every request includes:
- Configurable delay between requests
- Exponential backoff on errors
- Retry logic (3 attempts)

### Caching

The scraper caches results to avoid re-fetching:

```
data/raw/
  ├── teams.json          # Cached teams
  ├── players.json        # Cached players
  ├── matches.json        # Cached matches
  └── player_match_stats.json  # Cached stats
```

**To force re-fetch:** Delete the cached JSON files.

---

## 📝 Implementation Guide

The scraper template includes TODO markers for actual implementation.

### Step 1: Understand fotball.no Structure

Visit fotball.no and inspect:
1. League pages
2. Team pages
3. Match pages
4. Player statistics

Use browser DevTools (Network tab) to find API endpoints.

### Step 2: Implement Team Scraping

```typescript
async function scrapeTeams(league: string, season: number): Promise<Team[]> {
  // Example implementation:
  const url = `https://www.fotball.no/api/leagues/${league}/teams?season=${season}`;
  const response = await fetchWithRetry(url);
  const data = await response.json();
  
  return data.teams.map(team => ({
    id: team.id,
    name: team.name,
    league: league,
    season: season,
  }));
}
```

### Step 3: Implement Player Scraping

```typescript
async function scrapePlayers(teams: Team[]): Promise<Player[]> {
  const playersByTeam = await parallelMap(
    teams,
    async (team) => {
      const url = `https://www.fotball.no/api/teams/${team.id}/players`;
      const response = await fetchWithRetry(url);
      const data = await response.json();
      
      return data.players.map(p => ({
        id: p.id,
        name: p.name,
        teamId: team.id,
        position: p.position,
        dateOfBirth: p.birthDate,
      }));
    }
  );
  
  return playersByTeam.flat();
}
```

### Step 4: Implement Match Scraping

```typescript
async function scrapeMatches(league: string, season: number): Promise<Match[]> {
  const url = `https://www.fotball.no/api/leagues/${league}/matches?season=${season}`;
  const response = await fetchWithRetry(url);
  const data = await response.json();
  
  return data.matches.map(m => ({
    id: m.id,
    homeTeamId: m.homeTeam.id,
    awayTeamId: m.awayTeam.id,
    date: m.date,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    league: league,
    season: season,
    round: m.round,
  }));
}
```

### Step 5: Implement Player Match Stats

```typescript
async function scrapePlayerMatchStats(matches: Match[]): Promise<PlayerMatchStat[]> {
  const statsByMatch = await parallelMap(
    matches,
    async (match) => {
      const url = `https://www.fotball.no/api/matches/${match.id}/lineups`;
      const response = await fetchWithRetry(url);
      const data = await response.json();
      
      // Process both home and away lineups
      const stats = [];
      for (const lineup of [data.home, data.away]) {
        for (const player of lineup.players) {
          stats.push({
            matchId: match.id,
            playerId: player.id,
            teamId: lineup.teamId,
            minutes: player.minutesPlayed,
            goals: player.goals,
            assists: player.assists,
            started: player.starting,
            teamGoalsFor: lineup.teamId === match.homeTeamId ? match.homeScore : match.awayScore,
            teamGoalsAgainst: lineup.teamId === match.homeTeamId ? match.awayScore : match.homeScore,
          });
        }
      }
      
      return stats;
    }
  );
  
  return statsByMatch.flat();
}
```

---

## 🛡️ Error Handling

The scraper includes comprehensive error handling:

### Retry Logic

```typescript
async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok && i < retries - 1) {
        await sleep(1000 * (i + 1)); // Exponential backoff
        continue;
      }
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
      await sleep(1000 * (i + 1));
    }
  }
}
```

### Graceful Degradation

If scraping fails:
1. Error is logged
2. Cached data is used if available
3. Sample data remains as fallback

---

## 📊 Data Validation

After scraping, validate your data:

```bash
# Check data integrity
npm run compute
```

The compute script will:
- Validate all JSON files
- Check referential integrity
- Report any issues

---

## 🔍 Debugging

### Enable Verbose Logging

Add to `scrape.ts`:

```typescript
const DEBUG = true;

if (DEBUG) {
  console.log('Request URL:', url);
  console.log('Response:', data);
}
```

### Test Individual Functions

```typescript
// Test teams scraping only
const teams = await scrapeTeams('eliteserien', 2024);
console.log(teams);
```

### Check Network Requests

Monitor requests in your terminal:

```bash
# Run with verbose output
npm run scrape 2>&1 | tee scrape.log
```

---

## ⚡ Performance Tips

### 1. Optimize Concurrency

Start conservative, then increase:

```typescript
MAX_CONCURRENT_REQUESTS: 3  // Start here
MAX_CONCURRENT_REQUESTS: 5  // Increase if stable
MAX_CONCURRENT_REQUESTS: 10 // Only if server handles it well
```

### 2. Use Caching Effectively

Don't re-fetch unchanged data:

```bash
# Only re-fetch matches (delete only matches.json)
rm data/raw/matches.json
npm run scrape
```

### 3. Incremental Updates

For ongoing seasons, fetch only new matches:

```typescript
// Filter out already-scraped matches
const existingMatches = loadCached<Match[]>('matches.json') || [];
const newMatches = allMatches.filter(m => 
  !existingMatches.some(em => em.id === m.id)
);
```

---

## 📈 Expected Performance

| Task | Items | Time (5 concurrent) |
|------|-------|---------------------|
| Teams | 16 | ~5 seconds |
| Players | 400 | ~2 minutes |
| Matches | 240 | ~1 minute |
| Player Stats | 240 matches | ~3 minutes |

**Total:** ~6-7 minutes for a full season

---

## 🚨 Common Issues

### "Too Many Requests" (429)

**Solution:** Increase `REQUEST_DELAY_MS`:

```typescript
REQUEST_DELAY_MS: 500  // More conservative
```

### "Connection Timeout"

**Solution:** Reduce concurrency:

```typescript
MAX_CONCURRENT_REQUESTS: 3
```

### "Invalid JSON"

**Solution:** Check API response format:

```typescript
const text = await response.text();
console.log('Raw response:', text);
const data = JSON.parse(text);
```

### Missing Data

**Solution:** Validate API endpoints:

```bash
# Test endpoint manually
curl "https://www.fotball.no/api/..."
```

---

## 🔄 Automation

### Schedule Regular Updates

**Using cron (Linux/Mac):**

```bash
# Update data daily at 2 AM
0 2 * * * cd /path/to/soccer && npm run scrape && npm run compute
```

**Using Task Scheduler (Windows):**

Create a scheduled task to run:

```powershell
cd C:\path\to\soccer
npm run scrape
npm run compute
```

### CI/CD Integration

**GitHub Actions example:**

```yaml
name: Update Data
on:
  schedule:
    - cron: '0 2 * * *'
jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm run scrape
      - run: npm run compute
      - run: git add data/
      - run: git commit -m "Update data"
      - run: git push
```

---

## 📚 Additional Resources

- **[Data Schemas](DATA_SCHEMAS.md)** - Expected JSON format
- **[Development Guide](DEVELOPMENT.md)** - Metrics computation
- **fotball.no robots.txt** - Check allowed paths

---

## ✅ Checklist

Before running the scraper:

- [ ] Read and understand fotball.no's terms of service
- [ ] Implement scraping functions (replace TODOs)
- [ ] Test with small dataset first
- [ ] Configure rate limiting appropriately
- [ ] Set up error logging
- [ ] Validate output data

---

**Remember:** Be respectful of the data source. If you need large-scale access, contact fotball.no for official API access.
