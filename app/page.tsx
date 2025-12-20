import fs from 'fs';
import path from 'path';
import Link from 'next/link';

interface LeagueSummary {
    totalPlayers: number;
    totalMatches: number;
    totalGoals: number;
    lastUpdated: string | null;
}

interface PlayerStat {
    playerId: string;
    playerName: string;
    teamName: string;
    totalGoals: number;
    totalMinutes: number;
    matchesPlayed: number;
    teamImpact: number;
    qualified: boolean;
}

interface Team {
    id: string;
    name: string;
    league: string;
}

interface Match {
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    homeScore: number;
    awayScore: number;
    date: string;
}

function loadLeagueSummary(): LeagueSummary {
    try {
        const filePath = path.join(process.cwd(), 'data/derived/league_summary.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return { totalPlayers: 0, totalMatches: 0, totalGoals: 0, lastUpdated: null };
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

function loadTeams(): Team[] {
    try {
        const filePath = path.join(process.cwd(), 'data/raw/teams.json');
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

export default function Home() {
    const summary = loadLeagueSummary();
    const allPlayers = loadPlayerStats();
    const teams = loadTeams();
    const matches = loadMatches();

    // Get top scorers
    const topScorers = allPlayers
        .filter(p => p.totalGoals > 0)
        .sort((a, b) => b.totalGoals - a.totalGoals)
        .slice(0, 10);

    // Get top performers by Team Impact
    const topPerformers = allPlayers
        .filter(p => p.qualified)
        .sort((a, b) => b.teamImpact - a.teamImpact)
        .slice(0, 10);

    // Get leagues
    const leagues = Array.from(new Set(teams.map(t => t.league)));

    // Get recent matches
    const recentMatches = matches
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);

    return (
        <div className="container">
            {/* Quick Stats Bar */}
            <section style={{ paddingTop: '3rem', paddingBottom: '2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            {summary.totalPlayers.toLocaleString()}
                        </div>
                        <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>Players</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            {summary.totalMatches.toLocaleString()}
                        </div>
                        <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>Matches</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            {summary.totalGoals.toLocaleString()}
                        </div>
                        <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>Goals</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            {leagues.length}
                        </div>
                        <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>Leagues</div>
                    </div>
                </div>
            </section>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
                {/* Top Scorers */}
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Top Scorers</h2>
                        <Link href="/players" style={{ fontSize: '0.875rem' }}>View all →</Link>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>#</th>
                                <th>Player</th>
                                <th className="numeric">Goals</th>
                                <th className="numeric">Matches</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topScorers.map((player, index) => (
                                <tr key={player.playerId}>
                                    <td className="secondary" style={{ fontWeight: '600' }}>{index + 1}</td>
                                    <td>
                                        <Link href={`/player/${player.playerId}`}>
                                            <div style={{ fontWeight: '500' }}>{player.playerName}</div>
                                            <div className="text-tertiary" style={{ fontSize: '0.8125rem' }}>
                                                {player.teamName}
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="numeric" style={{ fontWeight: '600' }}>{player.totalGoals}</td>
                                    <td className="numeric secondary">{player.matchesPlayed}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* Top Performers */}
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Top Performers</h2>
                        <Link href="/players" style={{ fontSize: '0.875rem' }}>View all →</Link>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>#</th>
                                <th>Player</th>
                                <th className="numeric">Impact</th>
                                <th className="numeric">Minutes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topPerformers.map((player, index) => (
                                <tr key={player.playerId}>
                                    <td className="secondary" style={{ fontWeight: '600' }}>{index + 1}</td>
                                    <td>
                                        <Link href={`/player/${player.playerId}`}>
                                            <div style={{ fontWeight: '500' }}>{player.playerName}</div>
                                            <div className="text-tertiary" style={{ fontSize: '0.8125rem' }}>
                                                {player.teamName}
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="numeric" style={{ fontWeight: '600' }}>
                                        {player.teamImpact.toFixed(2)}
                                    </td>
                                    <td className="numeric secondary">{player.totalMinutes.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>

            {/* Leagues Quick Access */}
            <section className="section">
                <h2 style={{ marginBottom: '1.5rem' }}>Leagues</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                    {leagues.map(league => {
                        const leagueTeams = teams.filter(t => t.league === league);
                        const leagueMatches = matches.filter(m => {
                            const homeTeam = teams.find(t => t.id === m.homeTeamId);
                            return homeTeam?.league === league;
                        });

                        return (
                            <Link
                                key={league}
                                href={`/teams?league=${encodeURIComponent(league)}`}
                                className="card"
                                style={{ padding: '1.5rem', transition: 'border-color 150ms ease' }}
                            >
                                <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>{league}</div>
                                <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                                    {leagueTeams.length} teams · {leagueMatches.length} matches
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Recent Matches */}
            <section className="section">
                <h2 style={{ marginBottom: '1.5rem' }}>Recent Matches</h2>
                <div className="stack">
                    {recentMatches.map(match => {
                        const homeTeam = teams.find(t => t.id === match.homeTeamId);
                        const awayTeam = teams.find(t => t.id === match.awayTeamId);

                        return (
                            <div
                                key={match.id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr auto 1fr',
                                    alignItems: 'center',
                                    gap: '2rem',
                                    padding: '1rem 0',
                                    borderBottom: '1px solid var(--color-border)'
                                }}
                            >
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: '500' }}>{homeTeam?.name || 'Unknown'}</div>
                                </div>
                                <div style={{ textAlign: 'center', minWidth: '100px' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                        {match.homeScore} - {match.awayScore}
                                    </div>
                                    <div className="text-tertiary" style={{ fontSize: '0.75rem' }}>
                                        {new Date(match.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontWeight: '500' }}>{awayTeam?.name || 'Unknown'}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
