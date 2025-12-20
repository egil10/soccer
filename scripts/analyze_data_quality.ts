import * as fs from 'fs';
import * as path from 'path';

/**
 * Comprehensive Data Quality Analysis
 * 
 * Analyzes all data files for:
 * - Missing or truncated data
 * - Data integrity issues
 * - Statistical anomalies
 * - Referential integrity
 */

// Types
interface Team {
    id: string;
    name: string;
    league: string;
    season: number;
}

interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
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

// Load data
function loadJSON<T>(filename: string): T[] {
    const filePath = path.join(process.cwd(), 'data/raw', filename);
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}

// Analysis functions
function analyzeTeamNames(teams: Team[]) {
    console.log('\n📊 TEAM NAME ANALYSIS');
    console.log('━'.repeat(60));

    // Check for truncated names (very short or suspicious patterns)
    const shortNames = teams.filter(t => t.name.length < 5);
    const duplicateNames = teams.filter((t, i, arr) =>
        arr.findIndex(t2 => t2.name === t.name) !== i
    );

    // Check for naming patterns
    const nameLengths = teams.map(t => t.name.length);
    const avgLength = nameLengths.reduce((a, b) => a + b, 0) / nameLengths.length;
    const maxLength = Math.max(...nameLengths);
    const minLength = Math.min(...nameLengths);

    console.log(`Total teams: ${teams.length}`);
    console.log(`Avg name length: ${avgLength.toFixed(1)} characters`);
    console.log(`Min/Max length: ${minLength}/${maxLength} characters`);
    console.log(`Short names (<5 chars): ${shortNames.length}`);
    console.log(`Duplicate names: ${duplicateNames.length}`);

    if (shortNames.length > 0) {
        console.log('\n⚠️  Suspiciously short team names:');
        shortNames.forEach(t => console.log(`  - ${t.name} (${t.name.length} chars)`));
    }

    if (duplicateNames.length > 0) {
        console.log('\n⚠️  Duplicate team names:');
        duplicateNames.forEach(t => console.log(`  - ${t.name}`));
    }

    // Sample team names
    console.log('\n📋 Sample team names:');
    teams.slice(0, 10).forEach(t => console.log(`  - ${t.name} (${t.league})`));
}

function analyzePlayerData(players: Player[], teams: Team[]) {
    console.log('\n📊 PLAYER DATA ANALYSIS');
    console.log('━'.repeat(60));

    const teamIds = new Set(teams.map(t => t.id));
    const orphanedPlayers = players.filter(p => !teamIds.has(p.teamId));
    const missingPosition = players.filter(p => !p.position);
    const missingDOB = players.filter(p => !p.dateOfBirth);

    // Name analysis
    const nameLengths = players.map(p => p.name.length);
    const avgNameLength = nameLengths.reduce((a, b) => a + b, 0) / nameLengths.length;

    // Check for duplicate names
    const nameCount = new Map<string, number>();
    players.forEach(p => {
        nameCount.set(p.name, (nameCount.get(p.name) || 0) + 1);
    });
    const duplicateNames = Array.from(nameCount.entries())
        .filter(([_, count]) => count > 1);

    console.log(`Total players: ${players.length}`);
    console.log(`Avg name length: ${avgNameLength.toFixed(1)} characters`);
    console.log(`Orphaned players (invalid teamId): ${orphanedPlayers.length}`);
    console.log(`Missing position: ${missingPosition.length} (${(missingPosition.length / players.length * 100).toFixed(1)}%)`);
    console.log(`Missing DOB: ${missingDOB.length} (${(missingDOB.length / players.length * 100).toFixed(1)}%)`);
    console.log(`Duplicate names: ${duplicateNames.length}`);

    if (orphanedPlayers.length > 0) {
        console.log('\n⚠️  Orphaned players (first 5):');
        orphanedPlayers.slice(0, 5).forEach(p =>
            console.log(`  - ${p.name} (teamId: ${p.teamId})`)
        );
    }

    if (duplicateNames.length > 0) {
        console.log('\n⚠️  Duplicate player names (first 5):');
        duplicateNames.slice(0, 5).forEach(([name, count]) =>
            console.log(`  - ${name} (${count} players)`)
        );
    }

    // Position distribution
    const positionCounts = new Map<string, number>();
    players.forEach(p => {
        if (p.position) {
            positionCounts.set(p.position, (positionCounts.get(p.position) || 0) + 1);
        }
    });

    console.log('\n📊 Position distribution:');
    Array.from(positionCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .forEach(([pos, count]) =>
            console.log(`  ${pos}: ${count} (${(count / players.length * 100).toFixed(1)}%)`)
        );
}

function analyzeMatches(matches: Match[], teams: Team[]) {
    console.log('\n📊 MATCH DATA ANALYSIS');
    console.log('━'.repeat(60));

    const teamIds = new Set(teams.map(t => t.id));
    const invalidHomeTeam = matches.filter(m => !teamIds.has(m.homeTeamId));
    const invalidAwayTeam = matches.filter(m => !teamIds.has(m.awayTeamId));

    // Score analysis
    const totalGoals = matches.reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);
    const avgGoalsPerMatch = totalGoals / matches.length;
    const highScoringMatches = matches.filter(m => (m.homeScore + m.awayScore) > 7);
    const zeroZeroDraws = matches.filter(m => m.homeScore === 0 && m.awayScore === 0);

    // Date analysis
    const dates = matches.map(m => new Date(m.date));
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

    console.log(`Total matches: ${matches.length}`);
    console.log(`Total goals: ${totalGoals.toLocaleString()}`);
    console.log(`Avg goals/match: ${avgGoalsPerMatch.toFixed(2)}`);
    console.log(`High-scoring matches (>7 goals): ${highScoringMatches.length}`);
    console.log(`0-0 draws: ${zeroZeroDraws.length}`);
    console.log(`Date range: ${minDate.toISOString().split('T')[0]} to ${maxDate.toISOString().split('T')[0]}`);
    console.log(`Invalid home team refs: ${invalidHomeTeam.length}`);
    console.log(`Invalid away team refs: ${invalidAwayTeam.length}`);

    // League distribution
    const leagueCounts = new Map<string, number>();
    matches.forEach(m => {
        leagueCounts.set(m.league, (leagueCounts.get(m.league) || 0) + 1);
    });

    console.log('\n📊 Matches by league:');
    Array.from(leagueCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .forEach(([league, count]) =>
            console.log(`  ${league}: ${count} matches`)
        );
}

function analyzePlayerMatchStats(stats: PlayerMatchStat[], matches: Match[], players: Player[]) {
    console.log('\n📊 PLAYER MATCH STATS ANALYSIS');
    console.log('━'.repeat(60));

    const matchIds = new Set(matches.map(m => m.id));
    const playerIds = new Set(players.map(p => p.id));

    const invalidMatchRefs = stats.filter(s => !matchIds.has(s.matchId));
    const invalidPlayerRefs = stats.filter(s => !playerIds.has(s.playerId));

    // Minutes analysis
    const totalMinutes = stats.reduce((sum, s) => sum + s.minutes, 0);
    const avgMinutes = totalMinutes / stats.length;
    const overMinutes = stats.filter(s => s.minutes > 90);
    const zeroMinutes = stats.filter(s => s.minutes === 0);

    // Goals analysis
    const totalGoals = stats.reduce((sum, s) => sum + s.goals, 0);
    const playersWithGoals = stats.filter(s => s.goals > 0).length;
    const hatTricks = stats.filter(s => s.goals >= 3);

    // Verify goal totals match
    const matchGoalTotals = new Map<string, number>();
    stats.forEach(s => {
        const current = matchGoalTotals.get(s.matchId) || 0;
        matchGoalTotals.set(s.matchId, current + s.goals);
    });

    let goalMismatches = 0;
    matches.forEach(m => {
        const statsGoals = matchGoalTotals.get(m.id) || 0;
        const matchGoals = m.homeScore + m.awayScore;
        if (statsGoals !== matchGoals) {
            goalMismatches++;
        }
    });

    console.log(`Total stat entries: ${stats.length.toLocaleString()}`);
    console.log(`Total minutes: ${totalMinutes.toLocaleString()}`);
    console.log(`Avg minutes/entry: ${avgMinutes.toFixed(1)}`);
    console.log(`Entries >90 minutes: ${overMinutes.length}`);
    console.log(`Entries with 0 minutes: ${zeroMinutes.length}`);
    console.log(`Total goals: ${totalGoals.toLocaleString()}`);
    console.log(`Entries with goals: ${playersWithGoals}`);
    console.log(`Hat-tricks: ${hatTricks.length}`);
    console.log(`Invalid match refs: ${invalidMatchRefs.length}`);
    console.log(`Invalid player refs: ${invalidPlayerRefs.length}`);
    console.log(`Goal total mismatches: ${goalMismatches}`);

    if (goalMismatches > 0) {
        console.log('\n⚠️  WARNING: Goal totals don\'t match between matches and stats!');
    }
}

function analyzeDataIntegrity(teams: Team[], players: Player[], matches: Match[], stats: PlayerMatchStat[]) {
    console.log('\n📊 DATA INTEGRITY ANALYSIS');
    console.log('━'.repeat(60));

    // Check for missing IDs
    const teamIds = new Set(teams.map(t => t.id));
    const playerIds = new Set(players.map(p => p.id));
    const matchIds = new Set(matches.map(m => m.id));

    // Check referential integrity
    const playersWithInvalidTeam = players.filter(p => !teamIds.has(p.teamId));
    const matchesWithInvalidHome = matches.filter(m => !teamIds.has(m.homeTeamId));
    const matchesWithInvalidAway = matches.filter(m => !teamIds.has(m.awayTeamId));
    const statsWithInvalidMatch = stats.filter(s => !matchIds.has(s.matchId));
    const statsWithInvalidPlayer = stats.filter(s => !playerIds.has(s.playerId));
    const statsWithInvalidTeam = stats.filter(s => !teamIds.has(s.teamId));

    console.log('Referential Integrity:');
    console.log(`  Players with invalid teamId: ${playersWithInvalidTeam.length}`);
    console.log(`  Matches with invalid homeTeamId: ${matchesWithInvalidHome.length}`);
    console.log(`  Matches with invalid awayTeamId: ${matchesWithInvalidAway.length}`);
    console.log(`  Stats with invalid matchId: ${statsWithInvalidMatch.length}`);
    console.log(`  Stats with invalid playerId: ${statsWithInvalidPlayer.length}`);
    console.log(`  Stats with invalid teamId: ${statsWithInvalidTeam.length}`);

    const totalErrors = playersWithInvalidTeam.length + matchesWithInvalidHome.length +
        matchesWithInvalidAway.length + statsWithInvalidMatch.length +
        statsWithInvalidPlayer.length + statsWithInvalidTeam.length;

    if (totalErrors === 0) {
        console.log('\n✅ All referential integrity checks passed!');
    } else {
        console.log(`\n⚠️  Total integrity errors: ${totalErrors}`);
    }
}

// Main analysis
async function main() {
    console.log('🔍 COMPREHENSIVE DATA QUALITY ANALYSIS');
    console.log('═'.repeat(60));

    try {
        // Load all data
        console.log('\n📥 Loading data files...');
        const teams = loadJSON<Team>('teams.json');
        const players = loadJSON<Player>('players.json');
        const matches = loadJSON<Match>('matches.json');
        const stats = loadJSON<PlayerMatchStat>('player_match_stats.json');

        console.log(`✅ Loaded: ${teams.length} teams, ${players.length} players, ${matches.length} matches, ${stats.length} stats`);

        // Run analyses
        analyzeTeamNames(teams);
        analyzePlayerData(players, teams);
        analyzeMatches(matches, teams);
        analyzePlayerMatchStats(stats, matches, players);
        analyzeDataIntegrity(teams, players, matches, stats);

        // Summary
        console.log('\n📊 SUMMARY');
        console.log('═'.repeat(60));
        console.log(`Total data points: ${(teams.length + players.length + matches.length + stats.length).toLocaleString()}`);
        console.log(`Data quality: Run complete - check warnings above`);
        console.log('\n💡 Next steps:');
        console.log('  1. Review any warnings or errors above');
        console.log('  2. Fix data generation script if issues found');
        console.log('  3. Re-run: npm run generate-data');
        console.log('  4. Re-run: npm run compute\n');

    } catch (error) {
        console.error('❌ Error during analysis:', error);
        process.exit(1);
    }
}

main();
