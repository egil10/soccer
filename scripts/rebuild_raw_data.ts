import * as fs from 'fs';
import * as path from 'path';

/**
 * Rebuild empty raw teams/players/matches from derived player_stats
 * and player_match_stats (when raw tables were wiped but stats remain).
 */

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamId: string;
    teamName: string;
}

interface PlayerMatchStat {
    matchId: string;
    playerId: string;
    teamId: string;
    minutes: number;
    goals: number;
    assists: number;
    started: boolean;
    teamGoalsFor: number;
    teamGoalsAgainst: number;
}

const LEAGUE_RANGES: { name: string; start: number; count: number }[] = [
    { name: 'Eliteserien', start: 0, count: 16 },
    { name: 'OBOS-ligaen', start: 16, count: 16 },
    { name: '2. divisjon Avd. 1', start: 32, count: 14 },
    { name: '2. divisjon Avd. 2', start: 46, count: 14 },
    { name: '3. divisjon Avd. 1', start: 60, count: 14 },
    { name: '3. divisjon Avd. 2', start: 74, count: 14 },
    { name: '3. divisjon Avd. 3', start: 88, count: 14 },
    { name: '3. divisjon Avd. 4', start: 102, count: 14 },
    { name: 'Toppserien (Women)', start: 116, count: 12 },
    { name: '1. divisjon (Women)', start: 128, count: 12 },
];

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

function loadJSON<T>(filePath: string): T {
    const fullPath = path.join(process.cwd(), filePath);
    return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

function saveJSON(filePath: string, data: unknown): void {
    const fullPath = path.join(process.cwd(), filePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf-8');
}

function teamIndex(teamId: string): number {
    const n = parseInt(teamId.replace('team_', ''), 10);
    return Number.isFinite(n) ? n : 0;
}

function leagueForTeam(teamId: string): string {
    const idx = teamIndex(teamId);
    for (const range of LEAGUE_RANGES) {
        if (idx >= range.start && idx < range.start + range.count) {
            return range.name;
        }
    }
    return 'Unknown';
}

function hashString(s: string): number {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
}

function rebuild(): void {
    console.log('Rebuilding raw data from derived stats + match stats...');

    const playerStats = loadJSON<PlayerStat[]>('data/derived/player_stats.json');
    const matchStats = loadJSON<PlayerMatchStat[]>('data/raw/player_match_stats.json');

    // Teams
    const teamsMap = new Map<string, { id: string; name: string; league: string; season: number }>();
    for (const p of playerStats) {
        if (!teamsMap.has(p.teamId)) {
            teamsMap.set(p.teamId, {
                id: p.teamId,
                name: p.teamName,
                league: leagueForTeam(p.teamId),
                season: 2024,
            });
        }
    }
    const teams = [...teamsMap.values()].sort((a, b) => teamIndex(a.id) - teamIndex(b.id));

    // Players (positions/DOB approximated for UI when original raw was lost)
    const players = playerStats.map((p) => {
        const h = hashString(p.playerId);
        return {
            id: p.playerId,
            name: p.playerName,
            teamId: p.teamId,
            position: POSITIONS[h % POSITIONS.length],
            dateOfBirth: `${1990 + (h % 16)}-${String((h % 12) + 1).padStart(2, '0')}-${String((h % 28) + 1).padStart(2, '0')}`,
        };
    });

    // Matches from per-player rows
    type Side = { teamId: string; gf: number; ga: number };
    const matchSides = new Map<string, Map<string, Side>>();

    for (const s of matchStats) {
        if (!matchSides.has(s.matchId)) matchSides.set(s.matchId, new Map());
        const sides = matchSides.get(s.matchId)!;
        if (!sides.has(s.teamId)) {
            sides.set(s.teamId, {
                teamId: s.teamId,
                gf: s.teamGoalsFor,
                ga: s.teamGoalsAgainst,
            });
        }
    }

    const matches: {
        id: string;
        homeTeamId: string;
        awayTeamId: string;
        date: string;
        homeScore: number;
        awayScore: number;
        league: string;
        season: number;
        round: number;
    }[] = [];

    const sortedMatchIds = [...matchSides.keys()].sort((a, b) => {
        const ai = parseInt(a.replace('match_', ''), 10);
        const bi = parseInt(b.replace('match_', ''), 10);
        return ai - bi;
    });

    for (const matchId of sortedMatchIds) {
        const sides = [...matchSides.get(matchId)!.values()];
        if (sides.length !== 2) continue;

        // Deterministic home/away from id ordering
        sides.sort((a, b) => a.teamId.localeCompare(b.teamId));
        const [home, away] = sides;

        // Prefer side where gf matches opponent's ga
        let homeSide = home;
        let awaySide = away;
        if (home.gf === away.ga && home.ga === away.gf) {
            // already consistent either way
        } else if (away.gf === home.ga && away.ga === home.gf) {
            homeSide = away;
            awaySide = home;
        }

        const matchNum = parseInt(matchId.replace('match_', ''), 10) || 0;
        const league = leagueForTeam(homeSide.teamId);
        // Spread season Mar–Nov 2024
        const dayOffset = Math.floor((matchNum / Math.max(sortedMatchIds.length - 1, 1)) * 270);
        const date = new Date(Date.UTC(2024, 2, 1 + dayOffset));
        const dateStr = date.toISOString().slice(0, 10);
        const round = (matchNum % 30) + 1;

        matches.push({
            id: matchId,
            homeTeamId: homeSide.teamId,
            awayTeamId: awaySide.teamId,
            date: dateStr,
            homeScore: homeSide.gf,
            awayScore: awaySide.gf,
            league,
            season: 2024,
            round,
        });
    }

    saveJSON('data/raw/teams.json', teams);
    saveJSON('data/raw/players.json', players);
    saveJSON('data/raw/matches.json', matches);
    saveJSON('data/processed/teams.json', teams);
    saveJSON('data/processed/players.json', players);

    console.log(`Rebuilt ${teams.length} teams, ${players.length} players, ${matches.length} matches`);
}

try {
    rebuild();
} catch (error) {
    console.error('Rebuild failed:', error);
    process.exit(1);
}
