import Link from 'next/link';
import {
    loadLeagueSummary,
    loadPlayerStats,
    loadTeams,
    loadMatches,
    formatPlusMinus,
} from '@/lib/data';

export default function Home() {
    const summary = loadLeagueSummary();
    const allPlayers = loadPlayerStats();
    const teams = loadTeams();
    const matches = loadMatches();

    const topScorers = [...allPlayers]
        .filter((p) => p.totalGoals > 0)
        .sort((a, b) => b.totalGoals - a.totalGoals || b.totalAssists - a.totalAssists)
        .slice(0, 8);

    // Meaningful sample: regulars with 900+ minutes
    const topPerformers = [...allPlayers]
        .filter((p) => p.qualified && p.totalMinutes >= 900)
        .sort((a, b) => b.teamImpact - a.teamImpact)
        .slice(0, 8);

    const leagues = Array.from(new Set(teams.map((t) => t.league))).sort();

    const recentMatches = [...matches]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 6);

    const teamMap = new Map(teams.map((t) => [t.id, t]));

    const lastUpdated = summary.lastUpdated
        ? new Date(summary.lastUpdated).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : null;

    return (
        <div className="container">
            <section className="hero">
                <div className="hero-kicker">Norwegian football · 2024</div>
                <h1>See who actually moves the needle</h1>
                <p className="hero-lead">
                    Advanced metrics for every player and club — Team Impact, on-pitch +/−,
                    and clean tables without the noise.
                </p>
                <div className="hero-actions">
                    <Link href="/players" className="btn btn-primary">
                        Browse players
                    </Link>
                    <Link href="/teams" className="btn btn-secondary">
                        Explore teams
                    </Link>
                </div>
            </section>

            <section className="section-tight" style={{ paddingTop: 0 }}>
                <div className="metric-grid">
                    <div className="metric-card">
                        <span className="metric-value">{summary.totalPlayers.toLocaleString()}</span>
                        <span className="metric-label">Players</span>
                    </div>
                    <div className="metric-card">
                        <span className="metric-value">{summary.totalMatches.toLocaleString()}</span>
                        <span className="metric-label">Matches</span>
                    </div>
                    <div className="metric-card">
                        <span className="metric-value">{summary.totalGoals.toLocaleString()}</span>
                        <span className="metric-label">Goals</span>
                    </div>
                    <div className="metric-card">
                        <span className="metric-value">{leagues.length || teams.length}</span>
                        <span className="metric-label">{leagues.length ? 'Leagues' : 'Teams'}</span>
                    </div>
                </div>
                {lastUpdated && (
                    <p className="meta-line" style={{ marginTop: '1rem', marginBottom: 0 }}>
                        Data refreshed {lastUpdated}
                    </p>
                )}
            </section>

            <section className="section-tight">
                <div className="grid-2">
                    <div className="panel">
                        <div className="panel-header">
                            <h2>Top scorers</h2>
                            <Link href="/players">View all →</Link>
                        </div>
                        <div className="panel-body">
                            <table>
                                <thead>
                                    <tr>
                                        <th style={{ width: 48 }}>#</th>
                                        <th>Player</th>
                                        <th className="numeric">G</th>
                                        <th className="numeric">A</th>
                                        <th className="numeric">MP</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topScorers.map((player, index) => (
                                        <tr key={player.playerId}>
                                            <td>
                                                <span className={`rank rank-${index + 1}`}>{index + 1}</span>
                                            </td>
                                            <td>
                                                <Link href={`/player/${player.playerId}`}>
                                                    <div style={{ fontWeight: 550 }}>{player.playerName}</div>
                                                    <div className="player-sub">{player.teamName}</div>
                                                </Link>
                                            </td>
                                            <td className="numeric score">{player.totalGoals}</td>
                                            <td className="numeric secondary">{player.totalAssists}</td>
                                            <td className="numeric secondary">{player.matchesPlayed}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="panel">
                        <div className="panel-header">
                            <h2>Top impact</h2>
                            <Link href="/players">View all →</Link>
                        </div>
                        <div className="panel-body">
                            <table>
                                <thead>
                                    <tr>
                                        <th style={{ width: 48 }}>#</th>
                                        <th>Player</th>
                                        <th className="numeric">Impact</th>
                                        <th className="numeric">+/−90</th>
                                        <th className="numeric">Min</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topPerformers.map((player, index) => (
                                        <tr key={player.playerId}>
                                            <td>
                                                <span className={`rank rank-${index + 1}`}>{index + 1}</span>
                                            </td>
                                            <td>
                                                <Link href={`/player/${player.playerId}`}>
                                                    <div style={{ fontWeight: 550 }}>{player.playerName}</div>
                                                    <div className="player-sub">{player.teamName}</div>
                                                </Link>
                                            </td>
                                            <td className="numeric score text-accent">
                                                {player.teamImpact.toFixed(2)}
                                            </td>
                                            <td
                                                className={`numeric score ${
                                                    player.plusMinusPer90 >= 0 ? 'stat-positive' : 'stat-negative'
                                                }`}
                                            >
                                                {formatPlusMinus(player.plusMinusPer90)}
                                            </td>
                                            <td className="numeric secondary">
                                                {player.totalMinutes.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                    {topPerformers.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="secondary" style={{ padding: '1.5rem' }}>
                                                No qualified performers yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {leagues.length > 0 && (
                <section className="section-tight">
                    <div className="panel-header" style={{ paddingLeft: 0, paddingRight: 0, border: 'none' }}>
                        <h2>Leagues</h2>
                        <Link href="/teams">All teams →</Link>
                    </div>
                    <div className="grid-cards">
                        {leagues.map((league) => {
                            const leagueTeams = teams.filter((t) => t.league === league);
                            const leagueMatches = matches.filter((m) => m.league === league);
                            return (
                                <Link
                                    key={league}
                                    href={`/teams?league=${encodeURIComponent(league)}`}
                                    className="card card-link"
                                >
                                    <div style={{ fontWeight: 600, marginBottom: '0.4rem' }}>{league}</div>
                                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                                        {leagueTeams.length} teams · {leagueMatches.length} matches
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            <section className="section-tight">
                <div className="panel">
                    <div className="panel-header">
                        <h2>Recent results</h2>
                        <span className="badge">Latest</span>
                    </div>
                    <div className="panel-body">
                        {recentMatches.map((match) => {
                            const homeTeam = teamMap.get(match.homeTeamId);
                            const awayTeam = teamMap.get(match.awayTeamId);
                            return (
                                <div key={match.id} className="match-row">
                                    <div className="match-team home">{homeTeam?.name || 'Unknown'}</div>
                                    <div className="match-score-block">
                                        <div className="match-score">
                                            {match.homeScore} – {match.awayScore}
                                        </div>
                                        <div className="match-date">
                                            {new Date(match.date).toLocaleDateString('en-GB', {
                                                day: 'numeric',
                                                month: 'short',
                                            })}
                                            {match.league ? ` · ${match.league}` : ''}
                                        </div>
                                    </div>
                                    <div className="match-team away">{awayTeam?.name || 'Unknown'}</div>
                                </div>
                            );
                        })}
                        {recentMatches.length === 0 && (
                            <div className="padded panel-body text-secondary" style={{ padding: '1.5rem' }}>
                                No match data available.
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
