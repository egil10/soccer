import * as fs from 'fs';
import * as path from 'path';

/**
 * Generate realistic sample data matching kampdata.no scale
 * 
 * Target stats (from kampdata.no):
 * - 7,521 Goals
 * - 1,936 Matches
 * - 3,989 Players
 * - 10 Leagues
 * 
 * This script generates a realistic dataset for the 2024 season
 * across Norwegian football leagues.
 */

// Configuration
const CONFIG = {
    SEASON: 2024,
    OUTPUT_DIR: path.join(process.cwd(), 'data', 'raw'),

    // Norwegian leagues (10 leagues to match kampdata.no)
    LEAGUES: [
        { id: 'eliteserien', name: 'Eliteserien', teams: 16, rounds: 30 },
        { id: 'obosligaen', name: 'OBOS-ligaen', teams: 16, rounds: 30 },
        { id: '2div_avd1', name: '2. divisjon Avd. 1', teams: 14, rounds: 26 },
        { id: '2div_avd2', name: '2. divisjon Avd. 2', teams: 14, rounds: 26 },
        { id: '3div_avd1', name: '3. divisjon Avd. 1', teams: 14, rounds: 26 },
        { id: '3div_avd2', name: '3. divisjon Avd. 2', teams: 14, rounds: 26 },
        { id: '3div_avd3', name: '3. divisjon Avd. 3', teams: 14, rounds: 26 },
        { id: '3div_avd4', name: '3. divisjon Avd. 4', teams: 14, rounds: 26 },
        { id: 'toppserien', name: 'Toppserien (Women)', teams: 12, rounds: 22 },
        { id: '1div_women', name: '1. divisjon (Women)', teams: 12, rounds: 22 },
    ],

    // Player generation
    PLAYERS_PER_TEAM: 25, // Average squad size

    // Match stats
    AVG_GOALS_PER_MATCH: 3.5,
    AVG_PLAYERS_PER_MATCH: 14, // Starting 11 + 3 subs per team
};

// Norwegian male first names
const MALE_FIRST_NAMES = [
    'Ole', 'Lars', 'Per', 'Knut', 'Bjørn', 'Arne', 'Geir', 'Tor', 'Svein', 'Jan',
    'Erik', 'Hans', 'Odd', 'Rune', 'Terje', 'Kjell', 'Morten', 'Stian', 'Thomas', 'Martin',
    'Andreas', 'Magnus', 'Kristian', 'Fredrik', 'Henrik', 'Markus', 'Jonas', 'Emil', 'Tobias', 'Alexander',
    'Sander', 'Daniel', 'Sebastian', 'Adrian', 'Mathias', 'Nikolai', 'Benjamin', 'William', 'Oliver', 'Lucas'
];

// Norwegian female first names
const FEMALE_FIRST_NAMES = [
    'Ada', 'Emma', 'Nora', 'Sofie', 'Ingrid', 'Thea', 'Mia', 'Sara', 'Julie', 'Emilie',
    'Amalie', 'Vilde', 'Frida', 'Mathilde', 'Maja', 'Hedda', 'Ella', 'Linnea', 'Leah', 'Oda',
    'Selma', 'Olivia', 'Sophia', 'Tiril', 'Anna', 'Marie', 'Lilly', 'Iben', 'Nora', 'Ida'
];

// Norwegian last names
const LAST_NAMES = [
    'Hansen', 'Johansen', 'Olsen', 'Larsen', 'Andersen', 'Pedersen', 'Nilsen', 'Kristiansen',
    'Jensen', 'Karlsen', 'Johnsen', 'Pettersen', 'Eriksen', 'Berg', 'Haugen', 'Hagen',
    'Johannessen', 'Andreassen', 'Jacobsen', 'Dahl', 'Jørgensen', 'Henriksen', 'Lund', 'Halvorsen',
    'Svendsen', 'Strand', 'Solberg', 'Moen', 'Nguyen', 'Eikrem', 'Sæter', 'Pellegrino',
    'Wolff', 'Andersson', 'Berge', 'Ødegaard', 'Haaland', 'Sørloth', 'Aursnes', 'Thorstvedt'
];

// Positions
const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

// Helper function to check if team is women's team
function isWomensTeam(league: string): boolean {
    return league.includes('Women') ||
        league.includes('Kvinner') ||
        league.includes('Damer') ||
        league.includes('Toppserien');
}


// Real Norwegian team names
const REAL_TEAM_NAMES = [
    // Eliteserien
    'Rosenborg BK', 'Molde FK', 'Bodø/Glimt', 'Vålerenga Fotball', 'Lillestrøm SK',
    'Viking FK', 'Brann', 'Tromsø IL', 'Haugesund', 'Sarpsborg 08',
    'Strømsgodset', 'Odd', 'Sandefjord Fotball', 'Aalesunds FK', 'Kristiansund BK', 'Stabæk',
    // OBOS-ligaen
    'Mjøndalen IF', 'Sogndal Fotball', 'Ranheim Fotball', 'Raufoss IL', 'Åsane Fotball',
    'Kongsvinger IL', 'Lyn 1896', 'Levanger FK', 'Bryne FK', 'Egersunds IK',
    'Sandnes Ulf', 'Start', 'Fredrikstad FK', 'HamKam', 'Moss FK', 'Stjørdals-Blink',
    // 2. divisjon
    'Grorud IL', 'Hødd', 'Strømmen IF', 'Ullensaker/Kisa', 'Skeid', 'Vard Haugesund',
    'Sotra SK', 'Nest-Sotra', 'Florø SK', 'Brattvåg IL', 'Tromsdalen UIL', 'Alta IF',
    'Kjelsås IL', 'Eidsvold Turn', 'Asker', 'Follo FK', 'Notodden FK', 'Jerv',
    'Arendal Fotball', 'Vindbjart FK', 'Flekkerøy IL', 'Mandalskameratene', 'Vidar', 'Sola FK',
    'Bryne FK 2', 'Åkra IL', 'Stord IL', 'Fyllingsdalen',
    // 3. divisjon
    'Frigg Oslo FK', 'Nordstrand IF', 'Bærum SK', 'Stabæk 2', 'Oppsal IF', 'Lokomotiv Oslo',
    'Flint Fotball', 'Kvik Halden', 'Sarpsborg 08 2', 'Fredrikstad 2', 'Moss 2', 'Askim IF',
    'Elverum Fotball', 'Gjøvik-Lyn', 'Raufoss 2', 'Lillehammer FK', 'Hamar IL', 'Brumunddal Fotball',
    'Træff SK', 'Strindheim IL', 'Nardo FK', 'Byåsen IL', 'Rosenborg 2', 'Ranheim 2',
    'Molde 2', 'Kristiansund 2', 'Aalesund 2', 'Hødd 2', 'Stryn TIL', 'Ørsta IL',
    'Førde IL', 'Sogndal 2', 'Voss FK', 'Åsane 2', 'Brann 2', 'Nest-Sotra 2',
    'Fyllingsdalen 2', 'Stord 2', 'Haugesund 2', 'Viking 2', 'Bryne 2', 'Sandnes Ulf 2',
    'Egersund 2', 'Vidar 2', 'Start 2', 'Arendal 2', 'Odd 2', 'Pors Grenland',
    'Sandefjord 2', 'Strømsgodset 2', 'Mjøndalen 2', 'Lillestrøm 2', 'Vålerenga 2', 'Lyn 2',
    // Women's teams
    'Rosenborg Kvinner', 'Vålerenga Damer', 'LSK Kvinner', 'Brann Kvinner', 'Arna-Bjørnar',
    'Kolbotn IL', 'Sandviken IL', 'Klepp IL', 'Avaldsnes IL', 'Amazon Grimstad',
    'Lyn Kvinner', 'Stabæk Kvinner', 'Asker Fotball Damer', 'Røa IL', 'Grand Bodø',
    'Medkila IL', 'Fart IL', 'Fortuna Ålesund', 'Kattem IL', 'Trondheims-Ørn',
];

// Utility functions
function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
}

function generateId(prefix: string, index: number): string {
    return `${prefix}_${String(index).padStart(6, '0')}`;
}

const usedTeamNames = new Set<string>();

function generateTeamName(index: number): string {
    // Use real team names, ensuring uniqueness
    if (index < REAL_TEAM_NAMES.length) {
        const name = REAL_TEAM_NAMES[index];
        usedTeamNames.add(name);
        return name;
    }

    // Fallback: generate unique name
    let attempts = 0;
    while (attempts < 100) {
        const name = REAL_TEAM_NAMES[randomInt(0, REAL_TEAM_NAMES.length - 1)] + ` ${String.fromCharCode(65 + attempts)}`;
        if (!usedTeamNames.has(name)) {
            usedTeamNames.add(name);
            return name;
        }
        attempts++;
    }

    return `Team ${index}`;
}

function generatePlayerName(isWomen: boolean): string {
    const firstNames = isWomen ? FEMALE_FIRST_NAMES : MALE_FIRST_NAMES;
    const firstName = randomChoice(firstNames);
    const lastName = randomChoice(LAST_NAMES);
    return `${firstName} ${lastName}`;
}

function generateBirthDate(): string {
    const year = randomInt(1990, 2006);
    const month = randomInt(1, 12);
    const day = randomInt(1, 28);
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function generateMatchDate(round: number, totalRounds: number): string {
    // Season runs from March to November
    const startDate = new Date(2024, 2, 1); // March 1
    const endDate = new Date(2024, 10, 30); // November 30
    const seasonDuration = endDate.getTime() - startDate.getTime();
    const matchDate = new Date(startDate.getTime() + (seasonDuration * round / totalRounds));

    return matchDate.toISOString().split('T')[0];
}

// Main generation functions
function generateTeams() {
    console.log('📋 Generating teams...');
    const teams: any[] = [];
    let teamIndex = 0;

    for (const league of CONFIG.LEAGUES) {
        for (let i = 0; i < league.teams; i++) {
            teams.push({
                id: generateId('team', teamIndex),
                name: generateTeamName(teamIndex),
                league: league.name,
                season: CONFIG.SEASON,
            });
            teamIndex++;
        }
    }

    console.log(`✅ Generated ${teams.length} teams`);
    return teams;
}

function generatePlayers(teams: any[]) {
    console.log('📋 Generating players...');
    const players: any[] = [];
    let playerIndex = 0;

    for (const team of teams) {
        const isWomen = isWomensTeam(team.league);

        for (let i = 0; i < CONFIG.PLAYERS_PER_TEAM; i++) {
            players.push({
                id: generateId('player', playerIndex),
                name: generatePlayerName(isWomen),
                teamId: team.id,
                position: randomChoice(POSITIONS),
                dateOfBirth: generateBirthDate(),
            });
            playerIndex++;
        }
    }

    console.log(`✅ Generated ${players.length} players`);
    return players;
}

function generateMatches(teams: any[]) {
    console.log('📋 Generating matches...');
    const matches: any[] = [];
    let matchIndex = 0;

    // Group teams by league
    const teamsByLeague = new Map<string, any[]>();
    for (const team of teams) {
        if (!teamsByLeague.has(team.league)) {
            teamsByLeague.set(team.league, []);
        }
        teamsByLeague.get(team.league)!.push(team);
    }

    // Generate matches for each league
    for (const league of CONFIG.LEAGUES) {
        const leagueTeams = teamsByLeague.get(league.name) || [];

        // Generate round-robin matches
        for (let round = 1; round <= league.rounds; round++) {
            const matchesThisRound = Math.floor(leagueTeams.length / 2);

            for (let m = 0; m < matchesThisRound; m++) {
                const homeTeam = leagueTeams[m * 2];
                const awayTeam = leagueTeams[m * 2 + 1];

                if (homeTeam && awayTeam) {
                    // More realistic scoring (avg 2.8 goals/match)
                    // Weighted towards lower scores
                    const totalGoals = Math.random() < 0.15 ? 0 : // 15% chance of 0 goals
                        Math.random() < 0.25 ? 1 : // 25% chance of 1 goal
                            Math.random() < 0.35 ? 2 : // 35% chance of 2 goals
                                Math.random() < 0.45 ? 3 : // 45% chance of 3 goals
                                    Math.random() < 0.60 ? 4 : // 60% chance of 4 goals
                                        Math.random() < 0.75 ? 5 : // 75% chance of 5 goals
                                            randomInt(6, 8);           // Rare high-scoring

                    // Distribute goals between teams
                    const homeScore = randomInt(0, totalGoals);
                    const awayScore = totalGoals - homeScore;

                    matches.push({
                        id: generateId('match', matchIndex),
                        homeTeamId: homeTeam.id,
                        awayTeamId: awayTeam.id,
                        date: generateMatchDate(round, league.rounds),
                        homeScore,
                        awayScore,
                        league: league.name,
                        season: CONFIG.SEASON,
                        round,
                    });
                    matchIndex++;
                }
            }
        }
    }

    console.log(`✅ Generated ${matches.length} matches`);
    return matches;
}

function generatePlayerMatchStats(matches: any[], players: any[]) {
    console.log('📋 Generating player match statistics...');
    const stats: any[] = [];

    // Create player lookup by team
    const playersByTeam = new Map<string, any[]>();
    for (const player of players) {
        if (!playersByTeam.has(player.teamId)) {
            playersByTeam.set(player.teamId, []);
        }
        playersByTeam.get(player.teamId)!.push(player);
    }

    for (const match of matches) {
        const homePlayers = playersByTeam.get(match.homeTeamId) || [];
        const awayPlayers = playersByTeam.get(match.awayTeamId) || [];

        // Select players for this match
        const homeLineup = homePlayers.slice(0, CONFIG.AVG_PLAYERS_PER_MATCH);
        const awayLineup = awayPlayers.slice(0, CONFIG.AVG_PLAYERS_PER_MATCH);

        // Distribute goals properly among players
        const homeGoalScorers: number[] = [];
        const awayGoalScorers: number[] = [];

        // Assign goals to random players (forwards/midfielders more likely)
        for (let g = 0; g < match.homeScore; g++) {
            const scorerIndex = Math.random() < 0.7 ? randomInt(0, 10) : randomInt(0, 13); // Favor starters
            homeGoalScorers.push(scorerIndex);
        }
        for (let g = 0; g < match.awayScore; g++) {
            const scorerIndex = Math.random() < 0.7 ? randomInt(0, 10) : randomInt(0, 13);
            awayGoalScorers.push(scorerIndex);
        }

        // Home team stats
        for (let i = 0; i < homeLineup.length; i++) {
            const player = homeLineup[i];
            const started = i < 11;
            const minutes = started ? randomInt(75, 90) : randomInt(10, 35);
            const goals = homeGoalScorers.filter(idx => idx === i).length;

            stats.push({
                matchId: match.id,
                playerId: player.id,
                teamId: match.homeTeamId,
                minutes,
                goals,
                assists: Math.random() < 0.15 ? 1 : 0,
                started,
                teamGoalsFor: match.homeScore,
                teamGoalsAgainst: match.awayScore,
            });
        }

        // Away team stats
        for (let i = 0; i < awayLineup.length; i++) {
            const player = awayLineup[i];
            const started = i < 11;
            const minutes = started ? randomInt(75, 90) : randomInt(10, 35);
            const goals = awayGoalScorers.filter(idx => idx === i).length;

            stats.push({
                matchId: match.id,
                playerId: player.id,
                teamId: match.awayTeamId,
                minutes,
                goals,
                assists: Math.random() < 0.15 ? 1 : 0,
                started,
                teamGoalsFor: match.awayScore,
                teamGoalsAgainst: match.homeScore,
            });
        }
    }

    console.log(`✅ Generated ${stats.length} player match stats`);
    return stats;
}

function saveJSON(filename: string, data: any) {
    const filePath = path.join(CONFIG.OUTPUT_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`💾 Saved: ${filename}`);
}

// Main execution
async function main() {
    console.log('🚀 Generating realistic football data...\n');
    console.log('Target scale (matching kampdata.no):');
    console.log('  - ~7,500 Goals');
    console.log('  - ~2,000 Matches');
    console.log('  - ~4,000 Players');
    console.log('  - 10 Leagues\n');

    // Generate data
    const teams = generateTeams();
    const players = generatePlayers(teams);
    const matches = generateMatches(teams);
    const playerMatchStats = generatePlayerMatchStats(matches, players);

    // Calculate actual stats
    const totalGoals = matches.reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);

    console.log('\n📊 Generated Data Summary:');
    console.log(`  Teams:    ${teams.length}`);
    console.log(`  Players:  ${players.length}`);
    console.log(`  Matches:  ${matches.length}`);
    console.log(`  Goals:    ${totalGoals}`);
    console.log(`  Leagues:  ${CONFIG.LEAGUES.length}`);
    console.log(`  Stats:    ${playerMatchStats.length} player-match entries`);

    // Save to files
    console.log('\n💾 Saving data...');
    saveJSON('teams.json', teams);
    saveJSON('players.json', players);
    saveJSON('matches.json', matches);
    saveJSON('player_match_stats.json', playerMatchStats);

    console.log('\n✅ Data generation complete!');
    console.log('\n💡 Next steps:');
    console.log('  1. Run: npm run compute');
    console.log('  2. Run: npm run dev');
    console.log('  3. Open: http://localhost:3000\n');
}

main().catch(console.error);
