import type { SceneId } from '../contracts';
import { gameCopy } from '../content';

export type { DialogueLine as Dialogue } from '../content';

export const characterNames = gameCopy.characterNames;
export const scripts = Object.fromEntries(Object.entries(gameCopy.scenes).map(([scene, copy]) => [scene, copy.dialogue])) as Record<SceneId, import('../content').DialogueLine[]>;
export const sceneNames = Object.fromEntries(Object.entries(gameCopy.scenes).map(([scene, copy]) => [scene, copy.name])) as Record<SceneId, string>;
