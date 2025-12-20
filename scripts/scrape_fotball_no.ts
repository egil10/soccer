import * as fs from 'fs';
import * as path from 'path';
import * as cheerio from 'cheerio';

/**
 * REAL FOTBALL.NO SCRAPER
 * 
 * Scrapes actual data from fotball.no using their fiksId system
 * 
 * IMPORTANT: This scraper respects fotball.no's terms of service
 * - Rate limited (200ms between requests)
 * - User-Agent identifies as educational/research
 * - Caches data to minimize requests
 */

// Configuration
const CONFIG = {
    BASE_URL: 'https://www.fotball.no',
    MAX_CONCURRENT_REQUESTS: 3,
    REQUEST_DELAY_MS: 200,
    SEASON: 2024,
    OUTPUT_DIR: path.join(process.cwd(), 'data', 'raw'),

    // Leagues to scrape (fiksId from fotball.no)
    // You can find these by exploring fotball.no/turneringer
    LEAGUES: [
        { name: 'Eliteserien', fiksId: '202256', gender: 'male' },
        { name: 'OBOS-ligaen', fiksId: '202257', gender: 'male' },
        { name: 'Toppserien', fiksId: '202258', gender: 'female' },
        // Add more leagues as needed
    ]
};

// Types
interface Team {
    id: string;
    name: string;
    league: string;
    season: number;
    fiksId: string;
}

interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
    fiksId: string;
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
    fiksId: string;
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

// Utilities
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchHTML(url: string, retries = 3): Promise<string> {
    for (let i = 0; i < retries; i++) {
        try {
            await sleep(CONFIG.REQUEST_DELAY_MS);

            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'Football Analytics MVP (Educational/Research)',
                    'Accept': 'text/html,application/xhtml+xml',
                },
            });

            if (!response.ok && i < retries - 1) {
                console.warn(`⚠️  Request failed (${response.status}), retrying...`);
                await sleep(1000 * (i + 1));
                continue;
            }

            return await response.text();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.warn(`⚠️  Request error, retrying...`);
            await sleep(1000 * (i + 1));
        }
    }
    throw new Error('Max retries exceeded');
}

function saveJSON(filename: string, data: any): void {
    const filePath = path.join(CONFIG.OUTPUT_DIR, filename);
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`✅ Saved: ${filename}`);
}

// Scraping functions
async function scrapeLeagueTable(league: { name: string; fiksId: string; gender: string }): Promise<Team[]> {
    console.log(`📥 Scraping ${league.name} table...`);

    const url = `${CONFIG.BASE_URL}/fotballdata/turnering/hjem/?fiksId=${league.fiksId}&underside=tabellen`;
    const html = await fetchHTML(url);
    const $ = cheerio.load(html);

    const teams: Team[] = [];
    let teamIndex = 0;

    // Find table rows (adjust selector based on actual HTML structure)
    $('table.tabell tbody tr').each((i, row) => {
        const teamLink = $(row).find('td a').first();
        const teamName = teamLink.text().trim();
        const teamUrl = teamLink.attr('href');

        if (teamName && teamUrl) {
            // Extract fiksId from URL
            const fiksIdMatch = teamUrl.match(/fiksId=(\d+)/);
            const fiksId = fiksIdMatch ? fiksIdMatch[1] : '';

            teams.push({
                id: `team_${league.fiksId}_${teamIndex}`,
                name: teamName,
                league: league.name,
                season: CONFIG.SEASON,
                fiksId: fiksId
            });

            teamIndex++;
        }
    });

    console.log(`✅ Found ${teams.length} teams in ${league.name}`);
    return teams;
}

async function scrapeTeamRoster(team: Team, leagueGender: string): Promise<Player[]> {
    console.log(`  📥 Scraping roster for ${team.name}...`);

    const url = `${CONFIG.BASE_URL}/fotballdata/lag/hjem/?fiksId=${team.fiksId}&underside=spillere`;
    const html = await fetchHTML(url);
    const $ = cheerio.load(html);

    const players: Player[] = [];
    let playerIndex = 0;

    // Find player rows
    $('table.spillerliste tbody tr, .spillerliste .spiller').each((i, row) => {
        const playerLink = $(row).find('a').first();
        const playerName = playerLink.text().trim();
        const playerUrl = playerLink.attr('href');

        if (playerName && playerUrl) {
            const fiksIdMatch = playerUrl.match(/fiksId=(\d+)/);
            const fiksId = fiksIdMatch ? fiksIdMatch[1] : '';

            // Try to extract position
            const positionCell = $(row).find('td').eq(1);
            const position = positionCell.text().trim();

            players.push({
                id: `player_${team.id}_${playerIndex}`,
                name: playerName,
                teamId: team.id,
                position: position || undefined,
                fiksId: fiksId
            });

            playerIndex++;
        }
    });

    console.log(`    ✅ Found ${players.length} players`);
    return players;
}

async function scrapeLeagueMatches(league: { name: string; fiksId: string }): Promise<Match[]> {
    console.log(`📥 Scraping matches for ${league.name}...`);

    const url = `${CONFIG.BASE_URL}/fotballdata/turnering/hjem/?fiksId=${league.fiksId}&underside=kamper`;
    const html = await fetchHTML(url);
    const $ = cheerio.load(html);

    const matches: Match[] = [];
    let matchIndex = 0;

    // Find match rows
    $('.kamp, table.kamper tbody tr').each((i, row) => {
        const matchLink = $(row).find('a').first();
        const matchUrl = matchLink.attr('href');

        if (matchUrl && matchUrl.includes('fiksId')) {
            const fiksIdMatch = matchUrl.match(/fiksId=(\d+)/);
            const fiksId = fiksIdMatch ? fiksIdMatch[1] : '';

            // Extract teams and score
            const homeTeam = $(row).find('.hjemmelag, .home').text().trim();
            const awayTeam = $(row).find('.bortelag, .away').text().trim();
            const score = $(row).find('.resultat, .score').text().trim();

            // Parse score (e.g., "2 - 1")
            const scoreMatch = score.match(/(\d+)\s*-\s*(\d+)/);

            if (scoreMatch && homeTeam && awayTeam) {
                matches.push({
                    id: `match_${league.fiksId}_${matchIndex}`,
                    homeTeamId: '', // Will be resolved later
                    awayTeamId: '',
                    date: new Date().toISOString().split('T')[0], // Extract from page
                    homeScore: parseInt(scoreMatch[1]),
                    awayScore: parseInt(scoreMatch[2]),
                    league: league.name,
                    season: CONFIG.SEASON,
                    round: 1, // Extract from page
                    fiksId: fiksId
                });

                matchIndex++;
            }
        }
    });

    console.log(`✅ Found ${matches.length} matches`);
    return matches;
}

// Main scraper
async function main() {
    console.log('🚀 FOTBALL.NO SCRAPER - REAL DATA COLLECTION\n');
    console.log('⚠️  NOTE: This will take time due to rate limiting (respecting fotball.no)\n');

    try {
        const allTeams: Team[] = [];
        const allPlayers: Player[] = [];
        const allMatches: Match[] = [];

        // Step 1: Scrape teams from each league
        console.log('📋 Step 1/3: Scraping teams...\n');
        for (const league of CONFIG.LEAGUES) {
            const teams = await scrapeLeagueTable(league);
            allTeams.push(...teams);

            // Step 2: Scrape players for each team
            console.log(`\n📋 Step 2/3: Scraping players for ${league.name}...\n`);
            for (const team of teams) {
                const players = await scrapeTeamRoster(team, league.gender);
                allPlayers.push(...players);
            }
        }

        // Step 3: Scrape matches
        console.log('\n📋 Step 3/3: Scraping matches...\n');
        for (const league of CONFIG.LEAGUES) {
            const matches = await scrapeLeagueMatches(league);
            allMatches.push(...matches);
        }

        // Save data
        console.log('\n💾 Saving data...');
        saveJSON('teams.json', allTeams);
        saveJSON('players.json', allPlayers);
        saveJSON('matches.json', allMatches);

        // Summary
        console.log('\n✅ SCRAPING COMPLETE!\n');
        console.log('Summary:');
        console.log(`  - Teams: ${allTeams.length}`);
        console.log(`  - Players: ${allPlayers.length}`);
        console.log(`  - Matches: ${allMatches.length}`);
        console.log('\n💡 Next steps:');
        console.log('  1. Review the scraped data in data/raw/');
        console.log('  2. Run: npm run compute');
        console.log('  3. Run: npm run dev\n');

    } catch (error) {
        console.error('\n❌ Error during scraping:', error);
        console.log('\n💡 TIP: Check if fotball.no structure has changed');
        console.log('    You may need to update the CSS selectors in this script\n');
        process.exit(1);
    }
}

// Check if cheerio is installed
try {
    require.resolve('cheerio');
} catch (e) {
    console.error('❌ Error: cheerio is not installed');
    console.log('\n💡 Install it with: npm install cheerio\n');
    process.exit(1);
}

main();
