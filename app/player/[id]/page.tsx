import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
    loadPlayerStats,
    loadPlayerMatchStats,
    loadMatches,
    loadTeams,
    formatPlusMinus,
} from '@/lib/data';

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
    const player = loadPlayerStats().find((p) => p.playerId === params.id);
    return { title: player?.playerName ?? 'Player' };
}

export default function PlayerPage({ params }: { params: { id: string } }) {
    const playerId = params.id;
    const player = loadPlayerStats().find((p) => p.playerId === playerId);

    if (!player) {
        notFound();
    }

    const playerMatchStats = loadPlayerMatchStats().filter((s) => s.playerId === playerId);
    const matches = loadMatches();
    const teams = loadTeams();

    const teamMap = new Map(teams.map((t) => [t.id, t]));
    const matchMap = new Map(matches.map((m) => [m.id, m]));

    const matchDetails = playerMatchStats
        .map((stat) => {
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
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b!.date).getTime() - new Date(a!.date).getTime());

    return (
        <div className="container page">
            <Link href="/players" className="back-link">
                ← Players
            </Link>

            <header className="page-header">
                <h1 className="profile-title">{player.playerName}</h1>
                <p className="profile-meta">
                    <Link href={`/teams/${player.teamId}`}>{player.teamName}</Link>
                    {player.qualified ? (
                        <span className="badge badge-accent" style={{ marginLeft: '0.75rem' }}>
                            Qualified
                        </span>
                    ) : (
                        <span className="badge" style={{ marginLeft: '0.75rem' }}>
                            Limited sample
                        </span>
                    )}
                </p>
            </header>

            <div className="metric-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="metric-card">
                    <span className="metric-value">{player.matchesPlayed}</span>
                    <span className="metric-label">Matches</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">{player.totalGoals}</span>
                    <span className="metric-label">Goals</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">{player.totalAssists}</span>
                    <span className="metric-label">Assists</span>
                </div>
                <div className="metric-card">
                    <span className="metric-value">{player.totalMinutes.toLocaleString()}</span>
                    <span className="metric-label">Minutes</span>
                </div>
            </div>

            <div className="panel" style={{ marginBottom: '1.5rem' }}>
                <div className="panel-header">
                    <h2>Advanced metrics</h2>
                </div>
                <div className="panel-body padded">
                    <div className="metric-grid">
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                Goals / match
                            </div>
                            <div className="score" style={{ fontSize: '1.5rem' }}>
                                {player.goalsPerMatch.toFixed(2)}
                            </div>
                        </div>
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                Min / match
                            </div>
                            <div className="score" style={{ fontSize: '1.5rem' }}>
                                {player.minutesPerMatch.toFixed(1)}
                            </div>
                        </div>
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                On-pitch GD
                            </div>
                            <div
                                className={`score ${
                                    player.onPitchGoalDifference >= 0 ? 'stat-positive' : 'stat-negative'
                                }`}
                                style={{ fontSize: '1.5rem' }}
                            >
                                {formatPlusMinus(player.onPitchGoalDifference, 0)}
                            </div>
                        </div>
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                +/− per 90
                            </div>
                            <div
                                className={`score ${
                                    player.plusMinusPer90 >= 0 ? 'stat-positive' : 'stat-negative'
                                }`}
                                style={{ fontSize: '1.5rem' }}
                            >
                                {formatPlusMinus(player.plusMinusPer90)}
                            </div>
                        </div>
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                Minutes share
                            </div>
                            <div className="score" style={{ fontSize: '1.5rem' }}>
                                {(player.teamMinutesShare * 100).toFixed(1)}%
                            </div>
                        </div>
                        <div>
                            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>
                                Team impact
                            </div>
                            <div className="score text-accent" style={{ fontSize: '1.5rem' }}>
                                {player.qualified ? player.teamImpact.toFixed(2) : '—'}
                            </div>
                        </div>
                    </div>
                    {!player.qualified && (
                        <p className="meta-line" style={{ marginTop: '1.25rem', marginBottom: 0 }}>
                            Below the minutes threshold for Team Impact (performance Z + minutes Z).
                        </p>
                    )}
                </div>
            </div>

            <div className="panel">
                <div className="panel-header">
                    <h2>Match log</h2>
                    <span className="badge">{matchDetails.length} games</span>
                </div>
                <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Opponent</th>
                                <th className="numeric">H/A</th>
                                <th className="numeric">Min</th>
                                <th className="numeric">G</th>
                                <th className="numeric">A</th>
                                <th className="numeric">Score</th>
                                <th className="numeric">GD</th>
                            </tr>
                        </thead>
                        <tbody>
                            {matchDetails.map((match, idx) => (
                                <tr key={idx}>
                                    <td className="secondary">
                                        {new Date(match!.date).toLocaleDateString('en-GB', {
                                            day: 'numeric',
                                            month: 'short',
                                        })}
                                    </td>
                                    <td style={{ fontWeight: 550 }}>{match!.opponent}</td>
                                    <td className="numeric secondary">{match!.isHome ? 'H' : 'A'}</td>
                                    <td className="numeric">{match!.minutes}&apos;</td>
                                    <td className="numeric score">{match!.goals}</td>
                                    <td className="numeric secondary">{match!.assists}</td>
                                    <td className="numeric secondary">
                                        {match!.teamGoalsFor}–{match!.teamGoalsAgainst}
                                    </td>
                                    <td
                                        className={`numeric score ${
                                            match!.goalDiff >= 0 ? 'stat-positive' : 'stat-negative'
                                        }`}
                                    >
                                        {formatPlusMinus(match!.goalDiff, 0)}
                                    </td>
                                </tr>
                            ))}
                            {matchDetails.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="secondary" style={{ padding: '1.5rem' }}>
                                        No match history available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
