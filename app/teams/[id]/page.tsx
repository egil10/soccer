import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
    loadTeams,
    loadPlayerStats,
    loadPlayers,
    loadMatches,
    calculateAge,
    formatPlusMinus,
} from '@/lib/data';

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
    const team = loadTeams().find((t) => t.id === params.id);
    return { title: team?.name ?? 'Team' };
}

export default function TeamPage({ params }: { params: { id: string } }) {
    const teamId = params.id;
    const team = loadTeams().find((t) => t.id === teamId);

    if (!team) {
        notFound();
    }

    const teamPlayerStats = loadPlayerStats()
        .filter((p) => p.teamId === teamId)
        .sort((a, b) => b.totalMinutes - a.totalMinutes);

    const playerMap = new Map(loadPlayers().map((p) => [p.id, p]));
    const teamMatches = loadMatches()
        .filter((m) => m.homeTeamId === teamId || m.awayTeamId === teamId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const allTeams = loadTeams();
    const teamMap = new Map(allTeams.map((t) => [t.id, t]));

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

    const totalGoals = teamPlayerStats.reduce((sum, p) => sum + p.totalGoals, 0);
    const totalAssists = teamPlayerStats.reduce((sum, p) => sum + p.totalAssists, 0);
    const matchCount = teamMatches.length;

    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const m of teamMatches) {
        const isHome = m.homeTeamId === teamId;
        const gf = isHome ? m.homeScore : m.awayScore;
        const ga = isHome ? m.awayScore : m.homeScore;
        if (gf > ga) wins++;
        else if (gf < ga) losses++;
        else draws++;
    }

    return (
        <div className="container page">
            <Link href="/teams" className="back-link">
                ← Teams
            </Link>

            <header className="page-header">
                <h1 className="profile-title">{team.name}</h1>
                <p className="profile-meta">
                    {team.league} · {team.season}
                </p>
            </header>

            <div className="metric-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="metric-card">
                    <span className="metric-value">{teamPlayerStats.length}</span>
                    <span className="metric-label">Players</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">{totalGoals}</span>
                    <span className="metric-label">Goals</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">{matchCount}</span>
                    <span className="metric-label">Matches</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">
                        {wins}–{draws}–{losses}
                    </span>
                    <span className="metric-label">W–D–L</span>
                </div>
                {weightedAvgAge !== null && (
                    <div className="metric-card">
                        <span className="metric-value">{weightedAvgAge.toFixed(1)}</span>
                        <span className="metric-label">Avg age (weighted)</span>
                    </div>
                )}
                <div className="metric-card">
                    <span className="metric-value">{totalAssists}</span>
                    <span className="metric-label">Assists</span>
                </div>
            </div>

            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                <div className="panel">
                    <div className="panel-header">
                        <h2>Roster</h2>
                        <span className="badge">{teamPlayerStats.length}</span>
                    </div>
                    <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Player</th>
                                    <th>Pos</th>
                                    <th className="numeric">MP</th>
                                    <th className="numeric">G</th>
                                    <th className="numeric">Min</th>
                                    <th className="numeric">Impact</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teamPlayerStats.map((stat) => {
                                    const player = playerMap.get(stat.playerId);
                                    return (
                                        <tr key={stat.playerId}>
                                            <td>
                                                <Link
                                                    href={`/player/${stat.playerId}`}
                                                    style={{ fontWeight: 550 }}
                                                >
                                                    {stat.playerName}
                                                </Link>
                                            </td>
                                            <td className="secondary">
                                                {player?.position?.slice(0, 3) || '—'}
                                            </td>
                                            <td className="numeric">{stat.matchesPlayed}</td>
                                            <td className="numeric score">{stat.totalGoals}</td>
                                            <td className="numeric secondary">
                                                {stat.totalMinutes.toLocaleString()}
                                            </td>
                                            <td className="numeric score text-accent">
                                                {stat.qualified ? stat.teamImpact.toFixed(2) : '—'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="panel">
                    <div className="panel-header">
                        <h2>Recent form</h2>
                        <span className="badge">Last {Math.min(10, teamMatches.length)}</span>
                    </div>
                    <div className="panel-body">
                        {teamMatches.slice(0, 10).map((match) => {
                            const isHome = match.homeTeamId === teamId;
                            const opponentId = isHome ? match.awayTeamId : match.homeTeamId;
                            const opponent = teamMap.get(opponentId)?.name || 'Unknown';
                            const gf = isHome ? match.homeScore : match.awayScore;
                            const ga = isHome ? match.awayScore : match.homeScore;
                            const gd = gf - ga;
                            return (
                                <div key={match.id} className="match-row" style={{ gridTemplateColumns: '1fr auto' }}>
                                    <div>
                                        <div className="match-team" style={{ textAlign: 'left' }}>
                                            {isHome ? 'vs' : '@'} {opponent}
                                        </div>
                                        <div className="match-date" style={{ textAlign: 'left' }}>
                                            {new Date(match.date).toLocaleDateString('en-GB', {
                                                day: 'numeric',
                                                month: 'short',
                                            })}{' '}
                                            · {isHome ? 'Home' : 'Away'}
                                        </div>
                                    </div>
                                    <div className="match-score-block">
                                        <div
                                            className={`match-score ${
                                                gd > 0
                                                    ? 'stat-positive'
                                                    : gd < 0
                                                      ? 'stat-negative'
                                                      : ''
                                            }`}
                                        >
                                            {gf}–{ga}
                                        </div>
                                        <div className="match-date">{formatPlusMinus(gd, 0)} GD</div>
                                    </div>
                                </div>
                            );
                        })}
                        {teamMatches.length === 0 && (
                            <div style={{ padding: '1.5rem' }} className="text-secondary">
                                No matches found for this team.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
