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
        <div className="container mx-auto px-4">
            {/* Hero Section */}
            <section className="section text-center">
                <h1 className="mb-6">
                    Advanced Football Analytics
                </h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
                    Data-driven insights into player performance, team dynamics, and match outcomes.
                    Built on transparent metrics and reproducible computations.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link href="/players" className="btn">
                        Explore Players
                    </Link>
                    <Link href="/teams" className="btn-secondary">
                        View Teams
                    </Link>
                </div>
            </section>

            {/* Stats Grid */}
            <section className="section">
                <div className="stat-grid">
                    <div className="card stat-card">
                        <span className="stat-value">{summary.totalPlayers.toLocaleString()}</span>
                        <span className="stat-label">Total Players</span>
                    </div>
                    <div className="card stat-card">
                        <span className="stat-value">{summary.totalMatches.toLocaleString()}</span>
                        <span className="stat-label">Matches Analyzed</span>
                    </div>
                    <div className="card stat-card">
                        <span className="stat-value">{summary.totalGoals.toLocaleString()}</span>
                        <span className="stat-label">Goals Scored</span>
                    </div>
                </div>
            </section>

            {/* Featured Player */}
            {topPlayer && (
                <section className="section">
                    <div className="card max-w-2xl mx-auto">
                        <div className="text-center">
                            <p className="text-sm uppercase tracking-wide text-gray-500 mb-2">
                                Highest Team Impact
                            </p>
                            <h2 className="text-3xl font-bold mb-2">{topPlayer.playerName}</h2>
                            <p className="text-gray-600 mb-6">{topPlayer.teamName}</p>

                            <div className="grid grid-cols-3 gap-4 mt-6">
                                <div>
                                    <div className="text-2xl font-bold text-accent">{topPlayer.totalGoals}</div>
                                    <div className="text-sm text-gray-500">Goals</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-accent">{topPlayer.totalMinutes.toLocaleString()}</div>
                                    <div className="text-sm text-gray-500">Minutes</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-accent">{topPlayer.teamImpact.toFixed(2)}</div>
                                    <div className="text-sm text-gray-500">Team Impact</div>
                                </div>
                            </div>

                            <Link
                                href={`/player/${topPlayer.playerId}`}
                                className="inline-block mt-6 text-accent hover:opacity-70"
                            >
                                View Full Profile →
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* About Section */}
            <section className="section max-w-3xl mx-auto">
                <h2 className="text-center mb-6">About This Project</h2>
                <div className="space-y-4 text-gray-600">
                    <p>
                        This is a minimal viable product for football analytics, focusing on clarity,
                        correctness, and transparency. All data is stored as version-controlled JSON files,
                        and all metrics are computed using well-defined, reproducible formulas.
                    </p>
                    <p>
                        The platform analyzes match data, player performance, and team dynamics to provide
                        advanced metrics including Team Impact scores, performance Z-scores, and on-pitch
                        goal differentials.
                    </p>
                    <p className="text-sm italic">
                        Note: The data collection code is excluded from this public repository to respect
                        data source terms of service. All processed data and analytical computations are
                        fully transparent and available in the repository.
                    </p>
                </div>
            </section>
        </div>
    );
}
