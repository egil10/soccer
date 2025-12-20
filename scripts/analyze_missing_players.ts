import * as fs from 'fs';
import * as path from 'path';

/**
 * Analyze why players are missing from derived stats
 */

interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
}

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamName: string;
    totalGoals: number;
    totalMinutes: number;
    matchesPlayed: number;
}

interface PlayerMatchStat {
    playerId: string;
    matchId: string;
    minutes: number;
    goals: number;
}

function loadJSON<T>(filename: string, dir: 'raw' | 'derived'): T[] {
    const filePath = path.join(process.cwd(), 'data', dir, filename);
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}

async function main() {
    console.log('🔍 ANALYZING MISSING PLAYERS\n');

    const rawPlayers = loadJSON<Player>('players.json', 'raw');
    const derivedStats = loadJSON<PlayerStat>('player_stats.json', 'derived');
    const matchStats = loadJSON<PlayerMatchStat>('player_match_stats.json', 'raw');

    console.log(`📊 Player Counts:`);
    console.log(`   Raw players: ${rawPlayers.length}`);
    console.log(`   Derived stats: ${derivedStats.length}`);
    console.log(`   Missing: ${rawPlayers.length - derivedStats.length}\n`);

    // Find players in raw but not in derived
    const derivedPlayerIds = new Set(derivedStats.map(p => p.playerId));
    const missingPlayers = rawPlayers.filter(p => !derivedPlayerIds.has(p.id));

    console.log(`❌ Missing Players: ${missingPlayers.length}`);

    // Check if missing players have match stats
    const matchStatsPlayerIds = new Set(matchStats.map(s => s.playerId));
    const missingWithStats = missingPlayers.filter(p => matchStatsPlayerIds.has(p.id));
    const missingWithoutStats = missingPlayers.filter(p => !matchStatsPlayerIds.has(p.id));

    console.log(`   With match stats: ${missingWithStats.length}`);
    console.log(`   Without match stats: ${missingWithoutStats.length}\n`);

    // Analyze why they're missing
    if (missingWithStats.length > 0) {
        console.log(`⚠️  ${missingWithStats.length} players have match stats but aren't in derived data!`);
        console.log(`   This is a BUG in compute_metrics.ts\n`);

        // Sample missing player
        const sample = missingWithStats[0];
        const sampleStats = matchStats.filter(s => s.playerId === sample.id);
        const totalMinutes = sampleStats.reduce((sum, s) => sum + s.minutes, 0);
        const totalGoals = sampleStats.reduce((sum, s) => sum + s.goals, 0);

        console.log(`   Sample missing player:`);
        console.log(`     Name: ${sample.name}`);
        console.log(`     Matches: ${sampleStats.length}`);
        console.log(`     Minutes: ${totalMinutes}`);
        console.log(`     Goals: ${totalGoals}\n`);
    }

    if (missingWithoutStats.length > 0) {
        console.log(`ℹ️  ${missingWithoutStats.length} players have no match stats (never played)`);
        console.log(`   This is EXPECTED - they're squad players who didn't play\n`);
    }

    // Check player distribution
    const playersPerMatch = matchStats.length / derivedStats.length;
    console.log(`📈 Average match stats per player: ${playersPerMatch.toFixed(1)}`);

    console.log(`\n💡 CONCLUSION:`);
    if (missingWithStats.length > 0) {
        console.log(`   ❌ BUG: compute_metrics.ts is not processing all players with match data`);
        console.log(`   ✅ FIX: Update compute_metrics.ts to include all players with >0 minutes\n`);
    } else {
        console.log(`   ✅ No bug - missing players simply didn't play any matches\n`);
    }
}

main();
