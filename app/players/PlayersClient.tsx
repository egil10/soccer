'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamName: string;
    matchesPlayed: number;
    totalGoals: number;
    totalMinutes: number;
    goalsPerMatch: number;
    plusMinusPer90: number;
    teamImpact: number;
    qualified: boolean;
}

interface PlayersClientProps {
    players: PlayerStat[];
}

type SortField = 'playerName' | 'totalMinutes' | 'totalGoals' | 'teamImpact';

export default function PlayersClient({ players }: PlayersClientProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState<SortField>('teamImpact');
    const [sortDesc, setSortDesc] = useState(true);

    const filteredAndSorted = useMemo(() => {
        let result = [...players];

        // Filter by search term
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(p =>
                p.playerName.toLowerCase().includes(term) ||
                p.teamName.toLowerCase().includes(term)
            );
        }

        // Sort
        result.sort((a, b) => {
            const aVal = a[sortField];
            const bVal = b[sortField];

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortDesc
                    ? bVal.localeCompare(aVal)
                    : aVal.localeCompare(bVal);
            }

            return sortDesc
                ? (bVal as number) - (aVal as number)
                : (aVal as number) - (bVal as number);
        });

        return result;
    }, [players, searchTerm, sortField, sortDesc]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDesc(!sortDesc);
        } else {
            setSortField(field);
            setSortDesc(true);
        }
    };

    const SortIndicator = ({ field }: { field: SortField }) => {
        if (sortField !== field) return null;
        return <span className="ml-1">{sortDesc ? '↓' : '↑'}</span>;
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="mb-8">Players</h1>

            {/* Search and Controls */}
            <div className="mb-6 flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="search"
                        placeholder="Search by player or team name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full"
                    />
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleSort('totalMinutes')}
                        className={`btn-secondary ${sortField === 'totalMinutes' ? 'bg-gray-100' : ''}`}
                    >
                        Minutes <SortIndicator field="totalMinutes" />
                    </button>
                    <button
                        onClick={() => handleSort('totalGoals')}
                        className={`btn-secondary ${sortField === 'totalGoals' ? 'bg-gray-100' : ''}`}
                    >
                        Goals <SortIndicator field="totalGoals" />
                    </button>
                    <button
                        onClick={() => handleSort('teamImpact')}
                        className={`btn-secondary ${sortField === 'teamImpact' ? 'bg-gray-100' : ''}`}
                    >
                        Team Impact <SortIndicator field="teamImpact" />
                    </button>
                </div>
            </div>

            {/* Results count */}
            <p className="text-sm text-gray-500 mb-4">
                Showing {filteredAndSorted.length} of {players.length} players
            </p>

            {/* Players Table */}
            <div className="card overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th
                                className="cursor-pointer hover:text-accent"
                                onClick={() => handleSort('playerName')}
                            >
                                Player <SortIndicator field="playerName" />
                            </th>
                            <th>Team</th>
                            <th className="text-right">Matches</th>
                            <th className="text-right">Goals</th>
                            <th className="text-right">Minutes</th>
                            <th className="text-right">G/Match</th>
                            <th className="text-right">+/- per 90</th>
                            <th className="text-right">Team Impact</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAndSorted.map((player) => (
                            <tr key={player.playerId}>
                                <td>
                                    <Link
                                        href={`/player/${player.playerId}`}
                                        className="font-medium text-gray-900 hover:text-accent"
                                    >
                                        {player.playerName}
                                    </Link>
                                    {!player.qualified && (
                                        <span className="ml-2 text-xs text-gray-400" title="< 20% team minutes">
                                            *
                                        </span>
                                    )}
                                </td>
                                <td className="text-gray-600">{player.teamName}</td>
                                <td className="text-right">{player.matchesPlayed}</td>
                                <td className="text-right font-medium">{player.totalGoals}</td>
                                <td className="text-right">{player.totalMinutes.toLocaleString()}</td>
                                <td className="text-right">{player.goalsPerMatch.toFixed(2)}</td>
                                <td className="text-right">
                                    <span className={player.plusMinusPer90 >= 0 ? 'text-green-600' : 'text-red-600'}>
                                        {player.plusMinusPer90 > 0 ? '+' : ''}{player.plusMinusPer90.toFixed(2)}
                                    </span>
                                </td>
                                <td className="text-right font-medium">
                                    {player.qualified ? player.teamImpact.toFixed(2) : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <p className="text-sm text-gray-500 mt-4">
                * Players with less than 20% of team minutes are not qualified for Team Impact calculation
            </p>
        </div>
    );
}
