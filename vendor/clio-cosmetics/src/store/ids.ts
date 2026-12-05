// Deterministic ids (CLAUDE.md section 7): the same unlock on two phones becomes one record.
import { v5 as uuidv5 } from 'uuid';
import { PROJECT_NAMESPACE } from '../constants';

export const grantId = (cosmeticId: string) => uuidv5(`cosmetic:${cosmeticId}`, PROJECT_NAMESPACE);
export const achievementId = (key: string) => uuidv5(`achievement:${key}`, PROJECT_NAMESPACE);
/** The equipped look is one record per user, so every phone writes the same one (newest wins). */
export const loadoutId = () => uuidv5('loadout', PROJECT_NAMESPACE);
