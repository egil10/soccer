import fs from 'fs';
import path from 'path';

export interface LeagueSummary {
    totalPlayers: number;
    totalMatches: number;
    totalGoals: number;
    lastUpdated: string | null;
}

export interface PlayerStat {
    playerId: string;
    playerName: string;
    teamId: string;
    teamName: string;
    matchesPlayed: number;
    starts: number;
    substitute: number;
    totalMinutes: number;
    totalGoals: number;
    totalAssists: number;
    goalsPerMatch: number;
    minutesPerMatch: number;
    onPitchGoalDifference: number;
    plusMinusPer90: number;
    performanceZ: number;
    minutesZ: number;
    teamImpact: number;
    qualified: boolean;
    teamMinutesShare: number;
}

export interface Team {
    id: string;
    name: string;
    league: string;
    season: number;
}

export interface Match {
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    homeScore: number;
    awayScore: number;
    date: string;
    league: string;
    season: number;
    round: number;
}

export interface Player {
    id: string;
    name: string;
    teamId: string;
    position?: string;
    dateOfBirth?: string;
}

export interface PlayerMatchStat {
    matchId: string;
    playerId: string;
    teamId: string;
    minutes: number;
    goals: number;
    assists: number;
    started: boolean;
    teamGoalsFor: number;
    teamGoalsAgainst: number;
}

function readJSON<T>(relativePath: string, fallback: T): T {
    try {
        const filePath = path.join(process.cwd(), relativePath);
        return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    } catch {
        return fallback;
    }
}

export function loadLeagueSummary(): LeagueSummary {
    return readJSON('data/derived/league_summary.json', {
        totalPlayers: 0,
        totalMatches: 0,
        totalGoals: 0,
        lastUpdated: null,
    });
}

export function loadPlayerStats(): PlayerStat[] {
    return readJSON('data/derived/player_stats.json', []);
}

export function loadTeams(): Team[] {
    return readJSON('data/raw/teams.json', []);
}

export function loadMatches(): Match[] {
    return readJSON('data/raw/matches.json', []);
}

export function loadPlayers(): Player[] {
    return readJSON('data/raw/players.json', []);
}

export function loadPlayerMatchStats(): PlayerMatchStat[] {
    return readJSON('data/raw/player_match_stats.json', []);
}

export function formatPlusMinus(value: number, digits = 2): string {
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(digits)}`;
}

export function calculateAge(dateOfBirth: string): number {
    const birth = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}
