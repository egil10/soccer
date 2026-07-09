import type { Metadata } from 'next';
import { loadTeams, loadPlayerStats, loadMatches } from '@/lib/data';
import TeamsClient from './TeamsClient';

export const metadata: Metadata = {
    title: 'Teams',
};

export default function TeamsPage({
    searchParams,
}: {
    searchParams?: { league?: string };
}) {
    const teams = loadTeams();
    const playerStats = loadPlayerStats();
    const matches = loadMatches();

    const teamPlayerCounts = new Map<string, number>();
    const teamGoals = new Map<string, number>();
    for (const stat of playerStats) {
        teamPlayerCounts.set(stat.teamId, (teamPlayerCounts.get(stat.teamId) || 0) + 1);
        teamGoals.set(stat.teamId, (teamGoals.get(stat.teamId) || 0) + stat.totalGoals);
    }

    const teamMatchCounts = new Map<string, number>();
    for (const m of matches) {
        teamMatchCounts.set(m.homeTeamId, (teamMatchCounts.get(m.homeTeamId) || 0) + 1);
        teamMatchCounts.set(m.awayTeamId, (teamMatchCounts.get(m.awayTeamId) || 0) + 1);
    }

    const rows = teams.map((team) => ({
        id: team.id,
        name: team.name,
        league: team.league,
        season: team.season,
        players: teamPlayerCounts.get(team.id) || 0,
        goals: teamGoals.get(team.id) || 0,
        matches: teamMatchCounts.get(team.id) || 0,
    }));

    const leagues = Array.from(new Set(teams.map((t) => t.league))).sort();
    const initialLeague = searchParams?.league || '';

    return (
        <div className="container page">
            <header className="page-header">
                <h1>Teams</h1>
                <p>
                    {teams.length} clubs across {leagues.length} leagues — filter and open a roster.
                </p>
            </header>

            {teams.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p className="text-secondary" style={{ margin: 0 }}>
                        No team data available. Run the data rebuild / compute pipeline first.
                    </p>
                    <p className="meta-line" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                        <code>npm run rebuild-data && npm run compute</code>
                    </p>
                </div>
            ) : (
                <TeamsClient teams={rows} leagues={leagues} initialLeague={initialLeague} />
            )}
        </div>
    );
}
