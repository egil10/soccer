# Data Schemas

This document defines the JSON schemas for all data files in the project.

## Raw Data (`data/raw/`)

### teams.json

```typescript
interface Team {
  id: string;           // Unique team identifier (e.g., "team_001")
  name: string;         // Team name (e.g., "Rosenborg BK")
  league: string;       // League name (e.g., "Eliteserien")
  season: number;       // Season year (e.g., 2024)
}
```

**Example:**
```json
{
  "id": "team_001",
  "name": "Rosenborg BK",
  "league": "Eliteserien",
  "season": 2024
}
```

---

### players.json

```typescript
interface Player {
  id: string;              // Unique player identifier (e.g., "player_001")
  name: string;            // Player full name
  teamId: string;          // Reference to team ID
  position?: string;       // Position (optional, e.g., "Forward")
  dateOfBirth?: string;    // ISO date string (optional, e.g., "2000-01-15")
}
```

**Example:**
```json
{
  "id": "player_001",
  "name": "Ole Sæter",
  "teamId": "team_001",
  "position": "Forward",
  "dateOfBirth": "2000-01-15"
}
```

---

### matches.json

```typescript
interface Match {
  id: string;           // Unique match identifier (e.g., "match_001")
  homeTeamId: string;   // Home team ID
  awayTeamId: string;   // Away team ID
  date: string;         // Match date (ISO format, e.g., "2024-04-15")
  homeScore: number;    // Home team goals
  awayScore: number;    // Away team goals
  league: string;       // League name
  season: number;       // Season year
  round: number;        // Round/matchday number
}
```

**Example:**
```json
{
  "id": "match_001",
  "homeTeamId": "team_001",
  "awayTeamId": "team_002",
  "date": "2024-04-15",
  "homeScore": 2,
  "awayScore": 1,
  "league": "Eliteserien",
  "season": 2024,
  "round": 5
}
```

---

### player_match_stats.json

```typescript
interface PlayerMatchStat {
  matchId: string;          // Reference to match ID
  playerId: string;         // Reference to player ID
  teamId: string;           // Reference to team ID
  minutes: number;          // Minutes played (0-90+)
  goals: number;            // Goals scored
  assists: number;          // Assists (can be 0)
  started: boolean;         // true if started, false if substitute
  teamGoalsFor: number;     // Team's goals while player was on pitch
  teamGoalsAgainst: number; // Opponent's goals while player was on pitch
}
```

**Example:**
```json
{
  "matchId": "match_001",
  "playerId": "player_001",
  "teamId": "team_001",
  "minutes": 90,
  "goals": 2,
  "assists": 0,
  "started": true,
  "teamGoalsFor": 2,
  "teamGoalsAgainst": 1
}
```

---

## Derived Data (`data/derived/`)

### player_stats.json

```typescript
interface DerivedPlayerStat {
  // Identity
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  
  // Basic stats
  matchesPlayed: number;
  starts: number;
  substitute: number;
  totalMinutes: number;
  totalGoals: number;
  totalAssists: number;
  
  // Per-match metrics
  goalsPerMatch: number;        // Goals / Matches
  minutesPerMatch: number;      // Minutes / Matches
  
  // Advanced metrics
  onPitchGoalDifference: number;  // Sum of (GF - GA) when on pitch
  plusMinusPer90: number;         // (GD / Minutes) × 90
  performanceZ: number;           // Z-score of +/- per 90
  minutesZ: number;               // Z-score of minutes
  teamImpact: number;             // Performance Z + Minutes Z
  
  // Qualification
  qualified: boolean;             // true if ≥20% team minutes
  teamMinutesShare: number;       // Player minutes / Team total minutes
}
```

**Example:**
```json
{
  "playerId": "player_001",
  "playerName": "Ole Sæter",
  "teamId": "team_001",
  "teamName": "Rosenborg BK",
  "matchesPlayed": 2,
  "starts": 2,
  "substitute": 0,
  "totalMinutes": 180,
  "totalGoals": 3,
  "totalAssists": 1,
  "goalsPerMatch": 1.5,
  "minutesPerMatch": 90.0,
  "onPitchGoalDifference": -1,
  "plusMinusPer90": -0.5,
  "performanceZ": -0.27,
  "minutesZ": 0.54,
  "teamImpact": 0.27,
  "qualified": true,
  "teamMinutesShare": 0.5
}
```

---

### league_summary.json

```typescript
interface LeagueSummary {
  totalPlayers: number;      // Total unique players
  totalMatches: number;      // Total matches
  totalGoals: number;        // Total goals scored across all matches
  lastUpdated: string | null; // ISO timestamp of last computation
}
```

**Example:**
```json
{
  "totalPlayers": 5,
  "totalMatches": 3,
  "totalGoals": 10,
  "lastUpdated": "2024-12-20T00:55:00.000Z"
}
```

---

## Data Validation Rules

### Required Fields
All fields marked without `?` are required and must not be null.

### ID Format
- IDs should be unique strings
- Recommended format: `{type}_{number}` (e.g., `player_001`, `team_001`)

### Date Format
- All dates must be ISO 8601 format: `YYYY-MM-DD`
- Example: `"2024-04-15"`

### Numeric Constraints
- `minutes`: 0-120 (accounting for extra time)
- `goals`, `assists`: ≥ 0
- `homeScore`, `awayScore`: ≥ 0
- `round`, `season`: > 0

### Boolean Fields
- Must be `true` or `false` (not `1`/`0` or strings)

### Referential Integrity
- `teamId` in players must reference a valid team in teams.json
- `playerId` in player_match_stats must reference a valid player
- `matchId` in player_match_stats must reference a valid match
- `homeTeamId` and `awayTeamId` must reference valid teams

---

## Notes for Scraper Implementation

1. **Idempotency**: Running the scraper multiple times should produce identical output
2. **Completeness**: All matches for a player should have corresponding entries in player_match_stats
3. **Consistency**: Team goals (teamGoalsFor/Against) should match match scores
4. **Validation**: Validate all data before writing to JSON files
5. **Error Handling**: Log missing or invalid data, don't fail silently

---

## Sample Data Generation

For testing, you can use the sample data provided in `data/raw/`. This includes:
- 3 teams (Rosenborg BK, Molde FK, Bodø/Glimt)
- 5 players across the teams
- 3 matches
- 10 player-match stat entries

This is sufficient to test all features of the application.
