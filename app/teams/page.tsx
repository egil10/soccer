import fs from 'fs';
import path from 'path';
import Link from 'next/link';

interface Team {
    id: string;
    name: string;
    league: string;
    season: number;
}

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamId: string;
    totalMinutes: number;
}

function loadTeams(): Team[] {
    try {
        const filePath = path.join(process.cwd(), 'data/raw/teams.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
}

function loadPlayerStats(): PlayerStat[] {
    try {
        const filePath = path.join(process.cwd(), 'data/derived/player_stats.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
}

export default function TeamsPage() {
    const teams = loadTeams();
    const playerStats = loadPlayerStats();

    // Count players per team
    const teamPlayerCounts = new Map<string, number>();
    for (const stat of playerStats) {
        const count = teamPlayerCounts.get(stat.teamId) || 0;
        teamPlayerCounts.set(stat.teamId, count + 1);
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="mb-8">Teams</h1>

            {teams.length === 0 ? (
                <div className="card text-center py-12">
                    <p className="text-gray-500">No team data available. Please run the scraper first.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {teams.map(team => (
                        <Link
                            key={team.id}
                            href={`/teams/${team.id}`}
                            className="card hover:shadow-lg transition-shadow"
                        >
                            <h3 className="text-xl font-semibold mb-2">{team.name}</h3>
                            <p className="text-gray-600 text-sm mb-1">{team.league}</p>
                            <p className="text-gray-500 text-sm">
                                {teamPlayerCounts.get(team.id) || 0} players
                            </p>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
