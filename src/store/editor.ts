import { atom } from 'nanostores';
import type { Workspace } from '../domain/model';
import { createSeedWorkspace } from './seed';
import { initialPageId } from './seed';

export const $workspace = atom<Workspace>(createSeedWorkspace());
export const $activePageId = atom<string | null>(initialPageId);
export const $focus = atom<string | null>(null);

export function commit(next: Workspace, focus?: string | null) {
  $workspace.set(next);
  if (focus !== undefined) {
    $focus.set(focus);
  }
}
