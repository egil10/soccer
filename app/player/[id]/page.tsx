import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamId: string;
    teamName: string;
    matchesPlayed: number;
    starts: number;
    substitute: number;
    totalMinutes: number;
    totalGoals: number;
    totalAssists: number;
    goalsPerMatch: number;
    minutesPerMatch: number;
    onPitchGoalDifference: number;
    plusMinusPer90: number;
    performanceZ: number;
    minutesZ: number;
    teamImpact: number;
    qualified: boolean;
    teamMinutesShare: number;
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

interface Team {
    id: string;
    name: string;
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

function loadPlayerMatchStats(): PlayerMatchStat[] {
    try {
        const filePath = path.join(process.cwd(), 'data/raw/player_match_stats.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
}

function loadMatches(): Match[] {
    try {
        const filePath = path.join(process.cwd(), 'data/raw/matches.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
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

export default function PlayerPage({ params }: { params: { id: string } }) {
    const playerId = params.id;

    const allStats = loadPlayerStats();
    const player = allStats.find(p => p.playerId === playerId);

    if (!player) {
        notFound();
    }

    const playerMatchStats = loadPlayerMatchStats().filter(s => s.playerId === playerId);
    const matches = loadMatches();
    const teams = loadTeams();

    const teamMap = new Map(teams.map(t => [t.id, t]));
    const matchMap = new Map(matches.map(m => [m.id, m]));

    // Combine match stats with match details
    const matchDetails = playerMatchStats.map(stat => {
        const match = matchMap.get(stat.matchId);
        if (!match) return null;

        const isHome = match.homeTeamId === stat.teamId;
        const opponent = isHome
            ? teamMap.get(match.awayTeamId)?.name || 'Unknown'
            : teamMap.get(match.homeTeamId)?.name || 'Unknown';

        const goalDiff = stat.teamGoalsFor - stat.teamGoalsAgainst;

        return {
            date: match.date,
            opponent,
            isHome,
            minutes: stat.minutes,
            goals: stat.goals,
            assists: stat.assists,
            started: stat.started,
            teamGoalsFor: stat.teamGoalsFor,
            teamGoalsAgainst: stat.teamGoalsAgainst,
            goalDiff,
        };
    }).filter(Boolean).sort((a, b) => new Date(b!.date).getTime() - new Date(a!.date).getTime());

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Back link */}
            <Link href="/players" className="text-accent hover:opacity-70 mb-6 inline-block">
                ← Back to Players
            </Link>

            {/* Player Header */}
            <div className="mb-8">
                <h1 className="mb-2">{player.playerName}</h1>
                <p className="text-xl text-gray-600">
                    <Link href={`/teams/${player.teamId}`} className="hover:text-accent">
                        {player.teamName}
                    </Link>
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{player.matchesPlayed}</div>
                    <div className="text-sm text-gray-500 mt-1">Matches</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{player.totalGoals}</div>
                    <div className="text-sm text-gray-500 mt-1">Goals</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{player.totalMinutes.toLocaleString()}</div>
                    <div className="text-sm text-gray-500 mt-1">Minutes</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{player.starts}</div>
                    <div className="text-sm text-gray-500 mt-1">Starts</div>
                </div>
            </div>

            {/* Advanced Metrics */}
            <div className="card mb-8">
                <h2 className="text-xl font-semibold mb-4">Advanced Metrics</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                        <div className="text-sm text-gray-500 mb-1">Goals per Match</div>
                        <div className="text-2xl font-semibold">{player.goalsPerMatch.toFixed(2)}</div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 mb-1">Minutes per Match</div>
                        <div className="text-2xl font-semibold">{player.minutesPerMatch.toFixed(1)}</div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 mb-1">On-Pitch Goal Diff</div>
                        <div className={`text-2xl font-semibold ${player.onPitchGoalDifference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {player.onPitchGoalDifference > 0 ? '+' : ''}{player.onPitchGoalDifference}
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 mb-1">+/- per 90</div>
                        <div className={`text-2xl font-semibold ${player.plusMinusPer90 >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {player.plusMinusPer90 > 0 ? '+' : ''}{player.plusMinusPer90.toFixed(2)}
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 mb-1">Team Minutes Share</div>
                        <div className="text-2xl font-semibold">{(player.teamMinutesShare * 100).toFixed(1)}%</div>
                    </div>
                    {player.qualified && (
                        <div>
                            <div className="text-sm text-gray-500 mb-1">Team Impact</div>
                            <div className="text-2xl font-semibold text-accent">{player.teamImpact.toFixed(2)}</div>
                        </div>
                    )}
                </div>
                {!player.qualified && (
                    <p className="text-sm text-gray-500 mt-4 italic">
                        * Player has less than 20% of team minutes and is not qualified for Team Impact calculation
                    </p>
                )}
            </div>

            {/* Match History */}
            <div className="card">
                <h2 className="text-xl font-semibold mb-4">Match History</h2>
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Opponent</th>
                                <th className="text-center">H/A</th>
                                <th className="text-right">Minutes</th>
                                <th className="text-right">Goals</th>
                                <th className="text-right">Assists</th>
                                <th className="text-right">Team Score</th>
                                <th className="text-right">On-Pitch GD</th>
                            </tr>
                        </thead>
                        <tbody>
                            {matchDetails.map((match, idx) => (
                                <tr key={idx}>
                                    <td>{new Date(match!.date).toLocaleDateString()}</td>
                                    <td>{match!.opponent}</td>
                                    <td className="text-center text-gray-500">{match!.isHome ? 'H' : 'A'}</td>
                                    <td className="text-right">{match!.minutes}'</td>
                                    <td className="text-right font-medium">{match!.goals}</td>
                                    <td className="text-right">{match!.assists}</td>
                                    <td className="text-right text-gray-600">
                                        {match!.teamGoalsFor}-{match!.teamGoalsAgainst}
                                    </td>
                                    <td className={`text-right font-medium ${match!.goalDiff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {match!.goalDiff > 0 ? '+' : ''}{match!.goalDiff}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
