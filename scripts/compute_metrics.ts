import * as fs from 'fs';
import * as path from 'path';

// Type definitions
interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
}

interface Team {
    id: string;
    name: string;
    league: string;
    season: number;
}

interface Match {
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    date: string;
    homeScore: number;
    awayScore: number;
    league: string;
    season: number;
    round: number;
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

interface DerivedPlayerStat {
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
    goalsPerMatch: number;
    minutesPerMatch: number;

    // Advanced metrics
    onPitchGoalDifference: number;
    plusMinusPer90: number;
    performanceZ: number;
    minutesZ: number;
    teamImpact: number;

    // Qualification
    qualified: boolean;
    teamMinutesShare: number;
}

interface LeagueSummary {
    totalPlayers: number;
    totalMatches: number;
    totalGoals: number;
    lastUpdated: string;
}

// Helper functions
function loadJSON<T>(filePath: string): T {
    const fullPath = path.join(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) {
        console.warn(`File not found: ${fullPath}, returning empty array/object`);
        return (filePath.includes('summary') ? {} : []) as T;
    }
    const content = fs.readFileSync(fullPath, 'utf-8');
    return JSON.parse(content);
}

function saveJSON<T>(filePath: string, data: T): void {
    const fullPath = path.join(process.cwd(), filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf-8');
}

function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
}

function stdDev(values: number[]): number {
    if (values.length === 0) return 0;
    const avg = mean(values);
    const squareDiffs = values.map(value => Math.pow(value - avg, 2));
    return Math.sqrt(mean(squareDiffs));
}

function zScore(value: number, values: number[]): number {
    const avg = mean(values);
    const sd = stdDev(values);
    if (sd === 0) return 0;
    return (value - avg) / sd;
}

// Main computation function
function computeMetrics(): void {
    console.log('🔄 Loading data...');

    // Load raw data
    const players = loadJSON<Player[]>('data/raw/players.json');
    const teams = loadJSON<Team[]>('data/raw/teams.json');
    const matches = loadJSON<Match[]>('data/raw/matches.json');
    const playerMatchStats = loadJSON<PlayerMatchStat[]>('data/raw/player_match_stats.json');

    console.log(`📊 Loaded: ${players.length} players, ${teams.length} teams, ${matches.length} matches`);

    if (players.length === 0 || teams.length === 0 || matches.length === 0) {
        console.log('⚠️  No data to process. Please run the scraper first.');
        console.log('💡 The scraper code is excluded from this repository.');
        return;
    }

    // Create lookup maps
    const teamMap = new Map(teams.map(t => [t.id, t]));
    const playerMap = new Map(players.map(p => [p.id, p]));

    // Group stats by player
    const playerStatsMap = new Map<string, PlayerMatchStat[]>();
    for (const stat of playerMatchStats) {
        if (!playerStatsMap.has(stat.playerId)) {
            playerStatsMap.set(stat.playerId, []);
        }
        playerStatsMap.get(stat.playerId)!.push(stat);
    }

    // Team total player-minutes (for share display)
    const teamTotalMinutes = new Map<string, number>();
    // Unique matches per team (for qualification: share of available pitch time)
    const teamMatchIds = new Map<string, Set<string>>();
    for (const stat of playerMatchStats) {
        const current = teamTotalMinutes.get(stat.teamId) || 0;
        teamTotalMinutes.set(stat.teamId, current + stat.minutes);
        if (!teamMatchIds.has(stat.teamId)) teamMatchIds.set(stat.teamId, new Set());
        teamMatchIds.get(stat.teamId)!.add(stat.matchId);
    }

    console.log('🧮 Computing player metrics...');

    // Compute derived stats for each player
    const derivedStats: DerivedPlayerStat[] = [];

    for (const player of players) {
        const stats = playerStatsMap.get(player.id) || [];
        if (stats.length === 0) continue;

        const teamId = player.teamId;
        const team = teamMap.get(teamId);
        if (!team) continue;

        // Basic aggregations
        const matchesPlayed = stats.length;
        const starts = stats.filter(s => s.started).length;
        const substitute = matchesPlayed - starts;
        const totalMinutes = stats.reduce((sum, s) => sum + s.minutes, 0);
        const totalGoals = stats.reduce((sum, s) => sum + s.goals, 0);
        const totalAssists = stats.reduce((sum, s) => sum + (s.assists || 0), 0);

        // Per-match metrics
        const goalsPerMatch = matchesPlayed > 0 ? totalGoals / matchesPlayed : 0;
        const minutesPerMatch = matchesPlayed > 0 ? totalMinutes / matchesPlayed : 0;

        // On-pitch goal difference
        const onPitchGoalDifference = stats.reduce((sum, s) => {
            return sum + (s.teamGoalsFor - s.teamGoalsAgainst);
        }, 0);

        // +/- per 90
        const plusMinusPer90 = totalMinutes > 0 ? (onPitchGoalDifference / totalMinutes) * 90 : 0;

        // Share of all squad minutes (informational)
        const teamMinutes = teamTotalMinutes.get(teamId) || 1;
        const teamMinutesShare = totalMinutes / teamMinutes;

        // Qualification: >= 20% of available single-player pitch time
        // (team matches × 90). Using raw squad-minute sum made 20% unreachable.
        const teamMatchesPlayed = teamMatchIds.get(teamId)?.size || 1;
        const availableMinutes = teamMatchesPlayed * 90;
        const qualified = totalMinutes / availableMinutes >= 0.20;

        derivedStats.push({
            playerId: player.id,
            playerName: player.name,
            teamId: teamId,
            teamName: team.name,
            matchesPlayed,
            starts,
            substitute,
            totalMinutes,
            totalGoals,
            totalAssists,
            goalsPerMatch: Math.round(goalsPerMatch * 100) / 100,
            minutesPerMatch: Math.round(minutesPerMatch * 100) / 100,
            onPitchGoalDifference,
            plusMinusPer90: Math.round(plusMinusPer90 * 100) / 100,
            performanceZ: 0, // Will compute in second pass
            minutesZ: 0, // Will compute in second pass
            teamImpact: 0, // Will compute in second pass
            qualified,
            teamMinutesShare: Math.round(teamMinutesShare * 1000) / 1000,
        });
    }

    console.log('📈 Computing Z-scores and Team Impact...');

    // Second pass: compute Z-scores (only for qualified players)
    const qualifiedStats = derivedStats.filter(s => s.qualified);

    if (qualifiedStats.length > 0) {
        const plusMinusValues = qualifiedStats.map(s => s.plusMinusPer90);
        const minutesValues = qualifiedStats.map(s => s.totalMinutes);

        for (const stat of derivedStats) {
            if (stat.qualified) {
                stat.performanceZ = zScore(stat.plusMinusPer90, plusMinusValues);
                stat.minutesZ = zScore(stat.totalMinutes, minutesValues);
                stat.teamImpact = stat.performanceZ + stat.minutesZ;

                // Round for readability
                stat.performanceZ = Math.round(stat.performanceZ * 100) / 100;
                stat.minutesZ = Math.round(stat.minutesZ * 100) / 100;
                stat.teamImpact = Math.round(stat.teamImpact * 100) / 100;
            }
        }
    }

    console.log('💾 Saving derived data...');

    // Save derived stats
    saveJSON('data/derived/player_stats.json', derivedStats);

    // Compute and save league summary
    const totalGoals = matches.reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);
    const summary: LeagueSummary = {
        totalPlayers: players.length,
        totalMatches: matches.length,
        totalGoals,
        lastUpdated: new Date().toISOString(),
    };
    saveJSON('data/derived/league_summary.json', summary);

    console.log('✅ Metrics computation complete!');
    console.log(`   - ${derivedStats.length} players processed`);
    console.log(`   - ${qualifiedStats.length} qualified players (≥20% team minutes)`);
    console.log(`   - ${matches.length} matches analyzed`);
    console.log(`   - ${totalGoals} total goals`);
}

// Run the computation
try {
    computeMetrics();
} catch (error) {
    console.error('❌ Error computing metrics:', error);
    process.exit(1);
}
