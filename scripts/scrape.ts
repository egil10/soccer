import * as fs from 'fs';
import * as path from 'path';

// Configuration
const CONFIG = {
    // Fotball.no API endpoints (example - adjust based on actual API)
    BASE_URL: 'https://www.fotball.no',

    // Rate limiting
    MAX_CONCURRENT_REQUESTS: 5,
    REQUEST_DELAY_MS: 200,

    // Data scope
    SEASON: 2024,
    LEAGUES: ['eliteserien'], // Add more leagues as needed

    // Output paths
    OUTPUT_DIR: path.join(process.cwd(), 'data', 'raw'),
};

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

// Utility: Sleep function
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Utility: Rate-limited fetch with retry
async function fetchWithRetry(
    url: string,
    options: RequestInit = {},
    retries = 3
): Promise<Response> {
    for (let i = 0; i < retries; i++) {
        try {
            await sleep(CONFIG.REQUEST_DELAY_MS);
            const response = await fetch(url, {
                ...options,
                headers: {
                    'User-Agent': 'Football Analytics MVP (Educational/Research)',
                    ...options.headers,
                },
            });

            if (!response.ok && i < retries - 1) {
                console.warn(`⚠️  Request failed (${response.status}), retrying... (${i + 1}/${retries})`);
                await sleep(1000 * (i + 1)); // Exponential backoff
                continue;
            }

            return response;
        } catch (error) {
            if (i === retries - 1) throw error;
            console.warn(`⚠️  Request error, retrying... (${i + 1}/${retries})`);
            await sleep(1000 * (i + 1));
        }
    }
    throw new Error('Max retries exceeded');
}

// Utility: Parallel processing with concurrency limit
async function parallelMap<T, R>(
    items: T[],
    fn: (item: T, index: number) => Promise<R>,
    concurrency: number = CONFIG.MAX_CONCURRENT_REQUESTS
): Promise<R[]> {
    const results: R[] = [];
    const executing: Promise<void>[] = [];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        const promise = (async () => {
            try {
                const result = await fn(item, i);
                results[i] = result;
            } catch (error) {
                console.error(`❌ Error processing item ${i}:`, error);
                throw error;
            }
        })();

        executing.push(promise);

        if (executing.length >= concurrency) {
            await Promise.race(executing);
            executing.splice(executing.findIndex(p => p === promise), 1);
        }
    }

    await Promise.all(executing);
    return results;
}

// Save JSON to file
function saveJSON(filename: string, data: any): void {
    const filePath = path.join(CONFIG.OUTPUT_DIR, filename);
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`✅ Saved: ${filename}`);
}

// Load cached data if exists
function loadCached<T>(filename: string): T | null {
    const filePath = path.join(CONFIG.OUTPUT_DIR, filename);
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    return null;
}

// ============================================================================
// SCRAPING FUNCTIONS
// ============================================================================

/**
 * Fetch teams for a given league and season
 * 
 * NOTE: This is a template function. You need to implement the actual
 * scraping logic based on fotball.no's structure.
 */
async function scrapeTeams(league: string, season: number): Promise<Team[]> {
    console.log(`📥 Fetching teams for ${league} ${season}...`);

    // Check cache
    const cached = loadCached<Team[]>('teams.json');
    if (cached && cached.length > 0) {
        console.log(`✅ Using cached teams (${cached.length} teams)`);
        return cached;
    }

    // TODO: Implement actual scraping logic
    // Example structure:
    // const url = `${CONFIG.BASE_URL}/api/leagues/${league}/teams?season=${season}`;
    // const response = await fetchWithRetry(url);
    // const data = await response.json();
    // return data.teams.map(transformTeam);

    // For now, return empty array (will use sample data)
    console.log('⚠️  Scraping not implemented - using sample data');
    return [];
}

/**
 * Fetch players for given teams
 */
async function scrapePlayers(teams: Team[]): Promise<Player[]> {
    console.log(`📥 Fetching players for ${teams.length} teams...`);

    const cached = loadCached<Player[]>('players.json');
    if (cached && cached.length > 0) {
        console.log(`✅ Using cached players (${cached.length} players)`);
        return cached;
    }

    // Fetch players in parallel with rate limiting
    const playersByTeam = await parallelMap(
        teams,
        async (team) => {
            // TODO: Implement actual scraping
            // const url = `${CONFIG.BASE_URL}/api/teams/${team.id}/players`;
            // const response = await fetchWithRetry(url);
            // const data = await response.json();
            // return data.players.map(p => transformPlayer(p, team.id));

            console.log(`  ⏳ Fetching players for ${team.name}...`);
            return [];
        }
    );

    const allPlayers = playersByTeam.flat();
    console.log(`✅ Fetched ${allPlayers.length} players`);
    return allPlayers;
}

/**
 * Fetch matches for a league and season
 */
async function scrapeMatches(league: string, season: number): Promise<Match[]> {
    console.log(`📥 Fetching matches for ${league} ${season}...`);

    const cached = loadCached<Match[]>('matches.json');
    if (cached && cached.length > 0) {
        console.log(`✅ Using cached matches (${cached.length} matches)`);
        return cached;
    }

    // TODO: Implement actual scraping
    // const url = `${CONFIG.BASE_URL}/api/leagues/${league}/matches?season=${season}`;
    // const response = await fetchWithRetry(url);
    // const data = await response.json();
    // return data.matches.map(transformMatch);

    console.log('⚠️  Scraping not implemented - using sample data');
    return [];
}

/**
 * Fetch player match statistics
 */
async function scrapePlayerMatchStats(matches: Match[]): Promise<PlayerMatchStat[]> {
    console.log(`📥 Fetching player stats for ${matches.length} matches...`);

    const cached = loadCached<PlayerMatchStat[]>('player_match_stats.json');
    if (cached && cached.length > 0) {
        console.log(`✅ Using cached player match stats (${cached.length} entries)`);
        return cached;
    }

    // Fetch match stats in parallel
    const statsByMatch = await parallelMap(
        matches,
        async (match, index) => {
            // TODO: Implement actual scraping
            // const url = `${CONFIG.BASE_URL}/api/matches/${match.id}/stats`;
            // const response = await fetchWithRetry(url);
            // const data = await response.json();
            // return data.playerStats.map(s => transformPlayerMatchStat(s, match));

            if (index % 10 === 0) {
                console.log(`  ⏳ Progress: ${index}/${matches.length} matches`);
            }
            return [];
        }
    );

    const allStats = statsByMatch.flat();
    console.log(`✅ Fetched ${allStats.length} player match stats`);
    return allStats;
}

// ============================================================================
// MAIN SCRAPER
// ============================================================================

async function main() {
    console.log('🚀 Starting data collection...\n');
    console.log(`Configuration:`);
    console.log(`  - Season: ${CONFIG.SEASON}`);
    console.log(`  - Leagues: ${CONFIG.LEAGUES.join(', ')}`);
    console.log(`  - Max concurrent requests: ${CONFIG.MAX_CONCURRENT_REQUESTS}`);
    console.log(`  - Request delay: ${CONFIG.REQUEST_DELAY_MS}ms\n`);

    try {
        // Step 1: Fetch teams
        console.log('📋 Step 1/4: Fetching teams...');
        const allTeams: Team[] = [];
        for (const league of CONFIG.LEAGUES) {
            const teams = await scrapeTeams(league, CONFIG.SEASON);
            allTeams.push(...teams);
        }

        if (allTeams.length === 0) {
            console.log('⚠️  No teams fetched. Using existing sample data.');
            console.log('💡 To collect real data, implement the scraping functions in this file.\n');
        } else {
            saveJSON('teams.json', allTeams);
        }

        // Step 2: Fetch players
        console.log('\n📋 Step 2/4: Fetching players...');
        const allPlayers = await scrapePlayers(allTeams);

        if (allPlayers.length > 0) {
            saveJSON('players.json', allPlayers);
        }

        // Step 3: Fetch matches
        console.log('\n📋 Step 3/4: Fetching matches...');
        const allMatches: Match[] = [];
        for (const league of CONFIG.LEAGUES) {
            const matches = await scrapeMatches(league, CONFIG.SEASON);
            allMatches.push(...matches);
        }

        if (allMatches.length > 0) {
            saveJSON('matches.json', allMatches);
        }

        // Step 4: Fetch player match stats
        console.log('\n📋 Step 4/4: Fetching player match statistics...');
        const allStats = await scrapePlayerMatchStats(allMatches);

        if (allStats.length > 0) {
            saveJSON('player_match_stats.json', allStats);
        }

        // Summary
        console.log('\n✅ Data collection complete!\n');
        console.log('Summary:');
        console.log(`  - Teams: ${allTeams.length}`);
        console.log(`  - Players: ${allPlayers.length}`);
        console.log(`  - Matches: ${allMatches.length}`);
        console.log(`  - Player match stats: ${allStats.length}`);
        console.log('\n💡 Next step: Run "npm run compute" to generate metrics\n');

    } catch (error) {
        console.error('\n❌ Error during data collection:', error);
        process.exit(1);
    }
}

// Run the scraper
if (require.main === module) {
    main();
}

export { scrapeTeams, scrapePlayers, scrapeMatches, scrapePlayerMatchStats };
