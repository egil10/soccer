'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamName: string;
    matchesPlayed: number;
    totalGoals: number;
    totalAssists: number;
    totalMinutes: number;
    goalsPerMatch: number;
    plusMinusPer90: number;
    teamImpact: number;
    qualified: boolean;
}

interface PlayersClientProps {
    players: PlayerStat[];
}

type SortField =
    | 'playerName'
    | 'totalMinutes'
    | 'totalGoals'
    | 'totalAssists'
    | 'teamImpact'
    | 'plusMinusPer90';

const PAGE_SIZE = 50;

export default function PlayersClient({ players }: PlayersClientProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState<SortField>('teamImpact');
    const [sortDesc, setSortDesc] = useState(true);
    const [regularsOnly, setRegularsOnly] = useState(false);
    const [page, setPage] = useState(0);

    const filteredAndSorted = useMemo(() => {
        let result = [...players];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (p) =>
                    p.playerName.toLowerCase().includes(term) ||
                    p.teamName.toLowerCase().includes(term)
            );
        }

        if (regularsOnly) {
            result = result.filter((p) => p.qualified && p.totalMinutes >= 900);
        }

        result.sort((a, b) => {
            const aVal = a[sortField];
            const bVal = b[sortField];

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortDesc ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
            }

            return sortDesc
                ? (bVal as number) - (aVal as number)
                : (aVal as number) - (bVal as number);
        });

        return result;
    }, [players, searchTerm, sortField, sortDesc, regularsOnly]);

    const pageCount = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount - 1);
    const pageRows = filteredAndSorted.slice(
        safePage * PAGE_SIZE,
        safePage * PAGE_SIZE + PAGE_SIZE
    );

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDesc(!sortDesc);
        } else {
            setSortField(field);
            setSortDesc(true);
        }
        setPage(0);
    };

    const SortIndicator = ({ field }: { field: SortField }) => {
        if (sortField !== field) return null;
        return <span style={{ marginLeft: 4 }}>{sortDesc ? '↓' : '↑'}</span>;
    };

    return (
        <div className="container page">
            <header className="page-header">
                <h1>Players</h1>
                <p>Search the full dataset. Sort by impact, goals, minutes, or +/− per 90.</p>
            </header>

            <div className="toolbar">
                <div className="search-field">
                    <input
                        type="search"
                        placeholder="Search player or team…"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(0);
                        }}
                    />
                </div>
                <button
                    type="button"
                    className={`btn btn-secondary ${regularsOnly ? 'is-active' : ''}`}
                    onClick={() => {
                        setRegularsOnly(!regularsOnly);
                        setPage(0);
                    }}
                >
                    Regulars (900+ min)
                </button>
                <button
                    type="button"
                    className={`btn btn-secondary ${sortField === 'teamImpact' ? 'is-active' : ''}`}
                    onClick={() => handleSort('teamImpact')}
                >
                    Impact <SortIndicator field="teamImpact" />
                </button>
                <button
                    type="button"
                    className={`btn btn-secondary ${sortField === 'totalGoals' ? 'is-active' : ''}`}
                    onClick={() => handleSort('totalGoals')}
                >
                    Goals <SortIndicator field="totalGoals" />
                </button>
                <button
                    type="button"
                    className={`btn btn-secondary ${sortField === 'totalMinutes' ? 'is-active' : ''}`}
                    onClick={() => handleSort('totalMinutes')}
                >
                    Minutes <SortIndicator field="totalMinutes" />
                </button>
            </div>

            <p className="meta-line">
                Showing {pageRows.length} of {filteredAndSorted.length.toLocaleString()} players
                {filteredAndSorted.length !== players.length
                    ? ` (filtered from ${players.length.toLocaleString()})`
                    : ''}
            </p>

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th
                                className="sortable"
                                onClick={() => handleSort('playerName')}
                            >
                                Player <SortIndicator field="playerName" />
                            </th>
                            <th>Team</th>
                            <th className="numeric">MP</th>
                            <th
                                className="numeric sortable"
                                onClick={() => handleSort('totalGoals')}
                            >
                                G <SortIndicator field="totalGoals" />
                            </th>
                            <th
                                className="numeric sortable"
                                onClick={() => handleSort('totalAssists')}
                            >
                                A <SortIndicator field="totalAssists" />
                            </th>
                            <th
                                className="numeric sortable"
                                onClick={() => handleSort('totalMinutes')}
                            >
                                Min <SortIndicator field="totalMinutes" />
                            </th>
                            <th
                                className="numeric sortable"
                                onClick={() => handleSort('plusMinusPer90')}
                            >
                                +/−90 <SortIndicator field="plusMinusPer90" />
                            </th>
                            <th
                                className="numeric sortable"
                                onClick={() => handleSort('teamImpact')}
                            >
                                Impact <SortIndicator field="teamImpact" />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {pageRows.map((player) => (
                            <tr key={player.playerId}>
                                <td>
                                    <Link href={`/player/${player.playerId}`} style={{ fontWeight: 550 }}>
                                        {player.playerName}
                                    </Link>
                                    {!player.qualified && (
                                        <span className="text-tertiary" title="Not qualified for Team Impact">
                                            {' '}
                                            *
                                        </span>
                                    )}
                                </td>
                                <td className="secondary">{player.teamName}</td>
                                <td className="numeric">{player.matchesPlayed}</td>
                                <td className="numeric score">{player.totalGoals}</td>
                                <td className="numeric secondary">{player.totalAssists ?? 0}</td>
                                <td className="numeric secondary">
                                    {player.totalMinutes.toLocaleString()}
                                </td>
                                <td
                                    className={`numeric score ${
                                        player.plusMinusPer90 >= 0 ? 'stat-positive' : 'stat-negative'
                                    }`}
                                >
                                    {player.plusMinusPer90 > 0 ? '+' : ''}
                                    {player.plusMinusPer90.toFixed(2)}
                                </td>
                                <td className="numeric score">
                                    {player.qualified ? (
                                        <span className="text-accent">{player.teamImpact.toFixed(2)}</span>
                                    ) : (
                                        '—'
                                    )}
                                </td>
                            </tr>
                        ))}
                        {pageRows.length === 0 && (
                            <tr>
                                <td colSpan={8} className="secondary" style={{ padding: '2rem' }}>
                                    No players match your filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="pagination">
                <p className="meta-line" style={{ margin: 0 }}>
                    Page {safePage + 1} of {pageCount}
                </p>
                <div className="inline-sm inline">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={safePage === 0}
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                    >
                        Previous
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={safePage >= pageCount - 1}
                        onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                    >
                        Next
                    </button>
                </div>
            </div>

            <p className="meta-line" style={{ marginTop: '1.5rem' }}>
                * Players below the qualification threshold are excluded from Team Impact.
            </p>
        </div>
    );
}
