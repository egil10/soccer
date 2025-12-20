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
    teamImpact: number;
    qualified: boolean;
}

function loadLeagueSummary(): LeagueSummary {
    try {
        const filePath = path.join(process.cwd(), 'data/derived/league_summary.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return {
            totalPlayers: 0,
            totalMatches: 0,
            totalGoals: 0,
            lastUpdated: null,
        };
    }
}

function loadTopPlayer(): PlayerStat | null {
    try {
        const filePath = path.join(process.cwd(), 'data/derived/player_stats.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        const stats: PlayerStat[] = JSON.parse(content);

        // Find qualified player with highest team impact
        const qualified = stats.filter(s => s.qualified);
        if (qualified.length === 0) return null;

        qualified.sort((a, b) => b.teamImpact - a.teamImpact);
        return qualified[0];
    } catch {
        return null;
    }
}

export default function Home() {
    const summary = loadLeagueSummary();
    const topPlayer = loadTopPlayer();

    return (
        <div className="container">
            {/* Hero - Typography-first, calm */}
            <section className="section" style={{ paddingTop: '8rem', paddingBottom: '4rem' }}>
                <h1 style={{ marginBottom: '1.5rem', maxWidth: '800px' }}>
                    Football Analytics
                </h1>
                <p style={{ fontSize: '1.125rem', maxWidth: '600px', marginBottom: '2.5rem' }}>
                    Data-driven insights into player performance and team dynamics.
                    Transparent metrics, reproducible computations.
                </p>
                <div className="inline">
                    <Link href="/players" className="btn btn-primary">
                        Explore Players
                    </Link>
                    <Link href="/teams" className="btn btn-ghost">
                        View Teams
                    </Link>
                </div>
            </section>

            {/* Metrics - Big numbers, clear labels */}
            <section className="section">
                <div className="metric-grid">
                    <div className="metric">
                        <span className="metric-value">{summary.totalPlayers.toLocaleString()}</span>
                        <span className="metric-label">Players</span>
                    </div>
                    <div className="metric">
                        <span className="metric-value">{summary.totalMatches.toLocaleString()}</span>
                        <span className="metric-label">Matches</span>
                    </div>
                    <div className="metric">
                        <span className="metric-value">{summary.totalGoals.toLocaleString()}</span>
                        <span className="metric-label">Goals</span>
                    </div>
                </div>
            </section>

            {/* Featured Player - Minimal card */}
            {topPlayer && (
                <section className="section">
                    <div style={{ maxWidth: '600px' }}>
                        <p className="text-tertiary" style={{ fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                            Top Performer
                        </p>
                        <h2 style={{ marginBottom: '0.5rem' }}>{topPlayer.playerName}</h2>
                        <p className="text-secondary" style={{ marginBottom: '2rem' }}>{topPlayer.teamName}</p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    {topPlayer.totalGoals}
                                </div>
                                <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>
                                    Goals
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    {topPlayer.totalMinutes.toLocaleString()}
                                </div>
                                <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>
                                    Minutes
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    {topPlayer.teamImpact.toFixed(2)}
                                </div>
                                <div className="text-tertiary" style={{ fontSize: '0.875rem' }}>
                                    Team Impact
                                </div>
                            </div>
                        </div>

                        <Link href={`/player/${topPlayer.playerId}`}>
                            View Profile →
                        </Link>
                    </div>
                </section>
            )}

            {/* About - Editorial */}
            <section className="section" style={{ maxWidth: '700px' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>About</h3>
                <div className="stack">
                    <p>
                        This platform analyzes Norwegian football data to provide advanced performance metrics.
                        All data is stored as version-controlled JSON files, and all metrics are computed using
                        well-defined, reproducible formulas.
                    </p>
                    <p>
                        Key metrics include Team Impact scores (combining performance and playing time),
                        performance Z-scores, and on-pitch goal differentials. Only players meeting minimum
                        playing time thresholds are included in advanced rankings.
                    </p>
                    <p className="text-tertiary" style={{ fontSize: '0.875rem' }}>
                        Note: Data collection code is excluded from this repository to respect source terms of service.
                        All processed data and analytical computations are fully transparent and available in the repository.
                    </p>
                </div>
            </section>
        </div>
    );
}
