import fs from 'fs';
import path from 'path';
import PlayersClient from './PlayersClient';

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

function loadPlayers(): PlayerStat[] {
    try {
        const filePath = path.join(process.cwd(), 'data/derived/player_stats.json');
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
}

export default function PlayersPage() {
    const players = loadPlayers();

    return <PlayersClient players={players} />;
}
