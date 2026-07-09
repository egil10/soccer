'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

interface TeamRow {
    id: string;
    name: string;
    league: string;
    season: number;
    players: number;
    goals: number;
    matches: number;
}

interface TeamsClientProps {
    teams: TeamRow[];
    leagues: string[];
    initialLeague?: string;
}

export default function TeamsClient({ teams, leagues, initialLeague = '' }: TeamsClientProps) {
    const [search, setSearch] = useState('');
    const [league, setLeague] = useState(initialLeague);

    const filtered = useMemo(() => {
        let result = [...teams];
        if (league) {
            result = result.filter((t) => t.league === league);
        }
        if (search) {
            const term = search.toLowerCase();
            result = result.filter(
                (t) =>
                    t.name.toLowerCase().includes(term) ||
                    t.league.toLowerCase().includes(term)
            );
        }
        return result.sort((a, b) => a.name.localeCompare(b.name));
    }, [teams, search, league]);

    return (
        <>
            <div className="toolbar">
                <div className="search-field">
                    <input
                        type="search"
                        placeholder="Search teams…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    value={league}
                    onChange={(e) => setLeague(e.target.value)}
                    style={{ maxWidth: 260 }}
                    aria-label="Filter by league"
                >
                    <option value="">All leagues</option>
                    {leagues.map((l) => (
                        <option key={l} value={l}>
                            {l}
                        </option>
                    ))}
                </select>
            </div>

            <p className="meta-line">
                Showing {filtered.length} of {teams.length} teams
            </p>

            <div className="grid-cards">
                {filtered.map((team) => (
                    <Link key={team.id} href={`/teams/${team.id}`} className="card card-link">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                            <h3 style={{ margin: 0 }}>{team.name}</h3>
                            <span className="badge">{team.season}</span>
                        </div>
                        <p className="text-secondary" style={{ margin: '0.5rem 0 0.85rem', fontSize: '0.9rem' }}>
                            {team.league}
                        </p>
                        <div className="inline" style={{ gap: '1.25rem', fontSize: '0.85rem' }}>
                            <span className="text-tertiary">
                                <strong className="text-secondary">{team.players}</strong> players
                            </span>
                            <span className="text-tertiary">
                                <strong className="text-secondary">{team.goals}</strong> goals
                            </span>
                            <span className="text-tertiary">
                                <strong className="text-secondary">{team.matches}</strong> matches
                            </span>
                        </div>
                    </Link>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="card" style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <p className="text-secondary" style={{ margin: 0 }}>
                        No teams match your filters.
                    </p>
                </div>
            )}
        </>
    );
}
