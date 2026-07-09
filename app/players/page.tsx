import type { Metadata } from 'next';
import { loadPlayerStats } from '@/lib/data';
import PlayersClient from './PlayersClient';

export const metadata: Metadata = {
    title: 'Players',
};

export default function PlayersPage() {
    const players = loadPlayerStats();
    return <PlayersClient players={players} />;
}
