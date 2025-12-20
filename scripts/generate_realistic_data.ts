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

// Norwegian first names
const FIRST_NAMES = [
    'Ole', 'Lars', 'Per', 'Knut', 'Bjørn', 'Arne', 'Geir', 'Tor', 'Svein', 'Jan',
    'Erik', 'Hans', 'Odd', 'Rune', 'Terje', 'Kjell', 'Morten', 'Stian', 'Thomas', 'Martin',
    'Andreas', 'Magnus', 'Kristian', 'Fredrik', 'Henrik', 'Markus', 'Jonas', 'Emil', 'Tobias', 'Alexander',
    'Ada', 'Emma', 'Nora', 'Sofie', 'Ingrid', 'Thea', 'Mia', 'Sara', 'Julie', 'Emilie',
    'Amalie', 'Vilde', 'Frida', 'Mathilde', 'Maja', 'Hedda', 'Ella', 'Linnea', 'Leah', 'Oda'
];

// Norwegian last names
const LAST_NAMES = [
    'Hansen', 'Johansen', 'Olsen', 'Larsen', 'Andersen', 'Pedersen', 'Nilsen', 'Kristiansen',
    'Jensen', 'Karlsen', 'Johnsen', 'Pettersen', 'Eriksen', 'Berg', 'Haugen', 'Hagen',
    'Johannessen', 'Andreassen', 'Jacobsen', 'Dahl', 'Jørgensen', 'Henriksen', 'Lund', 'Halvorsen',
    'Svendsen', 'Strand', 'Solberg', 'Moen', 'Nguyen', 'Eikrem', 'Sæter', 'Pellegrino',
    'Wolff', 'Andersson', 'Haugen', 'Berge', 'Ødegaard', 'Haaland', 'Sørloth', 'Aursnes'
];

// Positions
const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

// Team name components
const TEAM_PREFIXES = [
    'FK', 'IL', 'SK', 'IF', 'IK', 'Stabæk', 'Vålerenga', 'Lillestrøm', 'Rosenborg',
    'Molde', 'Bodø/Glimt', 'Tromsø', 'Viking', 'Brann', 'Haugesund', 'Sarpsborg',
    'Strømsgodset', 'Odd', 'Sandefjord', 'Aalesund', 'Kristiansund', 'Mjøndalen'
];

const TEAM_SUFFIXES = [
    'BK', 'FK', 'IL', 'TIL', '08', 'Fotball', 'United', 'City'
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

function generateTeamName(index: number): string {
    if (index < TEAM_PREFIXES.length) {
        return TEAM_PREFIXES[index];
    }
    const prefix = randomChoice(TEAM_PREFIXES);
    const suffix = randomChoice(TEAM_SUFFIXES);
    return `${prefix} ${suffix}`;
}

function generatePlayerName(): string {
    const firstName = randomChoice(FIRST_NAMES);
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
        for (let i = 0; i < CONFIG.PLAYERS_PER_TEAM; i++) {
            players.push({
                id: generateId('player', playerIndex),
                name: generatePlayerName(),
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
                    const homeScore = randomInt(0, 5);
                    const awayScore = randomInt(0, 5);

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

        // Distribute goals among players
        let homeGoalsLeft = match.homeScore;
        let awayGoalsLeft = match.awayScore;

        // Home team stats
        for (let i = 0; i < homeLineup.length; i++) {
            const player = homeLineup[i];
            const started = i < 11;
            const minutes = started ? randomInt(70, 90) : randomInt(10, 30);
            const goals = homeGoalsLeft > 0 && Math.random() < 0.3 ? 1 : 0;
            homeGoalsLeft -= goals;

            stats.push({
                matchId: match.id,
                playerId: player.id,
                teamId: match.homeTeamId,
                minutes,
                goals,
                assists: Math.random() < 0.2 ? 1 : 0,
                started,
                teamGoalsFor: match.homeScore,
                teamGoalsAgainst: match.awayScore,
            });
        }

        // Away team stats
        for (let i = 0; i < awayLineup.length; i++) {
            const player = awayLineup[i];
            const started = i < 11;
            const minutes = started ? randomInt(70, 90) : randomInt(10, 30);
            const goals = awayGoalsLeft > 0 && Math.random() < 0.3 ? 1 : 0;
            awayGoalsLeft -= goals;

            stats.push({
                matchId: match.id,
                playerId: player.id,
                teamId: match.awayTeamId,
                minutes,
                goals,
                assists: Math.random() < 0.2 ? 1 : 0,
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
