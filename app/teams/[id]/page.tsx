import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';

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
    totalGoals: number;
    matchesPlayed: number;
    teamImpact: number;
    qualified: boolean;
}

interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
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

function loadPlayers(): Player[] {
    try {
        const filePath = path.join(process.cwd(), 'data/raw/players.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
}

function calculateAge(dateOfBirth: string): number {
    const birth = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

export default function TeamPage({ params }: { params: { id: string } }) {
    const teamId = params.id;

    const teams = loadTeams();
    const team = teams.find(t => t.id === teamId);

    if (!team) {
        notFound();
    }

    const allPlayerStats = loadPlayerStats();
    const teamPlayerStats = allPlayerStats.filter(p => p.teamId === teamId);

    const allPlayers = loadPlayers();
    const playerMap = new Map(allPlayers.map(p => [p.id, p]));

    // Sort by total minutes
    teamPlayerStats.sort((a, b) => b.totalMinutes - a.totalMinutes);

    // Calculate weighted average age
    let weightedAgeSum = 0;
    let totalMinutes = 0;

    for (const stat of teamPlayerStats) {
        const player = playerMap.get(stat.playerId);
        if (player?.dateOfBirth) {
            const age = calculateAge(player.dateOfBirth);
            weightedAgeSum += age * stat.totalMinutes;
            totalMinutes += stat.totalMinutes;
        }
    }

    const weightedAvgAge = totalMinutes > 0 ? weightedAgeSum / totalMinutes : null;

    // Team summary
    const totalGoals = teamPlayerStats.reduce((sum, p) => sum + p.totalGoals, 0);
    const totalMatches = teamPlayerStats.length > 0
        ? Math.max(...teamPlayerStats.map(p => p.matchesPlayed))
        : 0;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Back link */}
            <Link href="/teams" className="text-accent hover:opacity-70 mb-6 inline-block">
                ← Back to Teams
            </Link>

            {/* Team Header */}
            <div className="mb-8">
                <h1 className="mb-2">{team.name}</h1>
                <p className="text-xl text-gray-600">{team.league} · {team.season}</p>
            </div>

            {/* Team Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{teamPlayerStats.length}</div>
                    <div className="text-sm text-gray-500 mt-1">Players</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{totalGoals}</div>
                    <div className="text-sm text-gray-500 mt-1">Total Goals</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-accent">{totalMatches}</div>
                    <div className="text-sm text-gray-500 mt-1">Matches</div>
                </div>
                {weightedAvgAge && (
                    <div className="card text-center">
                        <div className="text-3xl font-bold text-accent">{weightedAvgAge.toFixed(1)}</div>
                        <div className="text-sm text-gray-500 mt-1">Avg Age (weighted)</div>
                    </div>
                )}
            </div>

            {/* Roster */}
            <div className="card">
                <h2 className="text-xl font-semibold mb-4">Roster</h2>
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Position</th>
                                <th className="text-right">Matches</th>
                                <th className="text-right">Goals</th>
                                <th className="text-right">Minutes</th>
                                <th className="text-right">Team Impact</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teamPlayerStats.map(stat => {
                                const player = playerMap.get(stat.playerId);
                                return (
                                    <tr key={stat.playerId}>
                                        <td>
                                            <Link
                                                href={`/player/${stat.playerId}`}
                                                className="font-medium text-gray-900 hover:text-accent"
                                            >
                                                {stat.playerName}
                                            </Link>
                                        </td>
                                        <td className="text-gray-600">{player?.position || '—'}</td>
                                        <td className="text-right">{stat.matchesPlayed}</td>
                                        <td className="text-right font-medium">{stat.totalGoals}</td>
                                        <td className="text-right">{stat.totalMinutes.toLocaleString()}</td>
                                        <td className="text-right font-medium">
                                            {stat.qualified ? stat.teamImpact.toFixed(2) : '—'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
