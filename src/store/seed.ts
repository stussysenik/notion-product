import type { Workspace } from '../domain/model';
import { addPage } from '../domain/operations';

export const initialPageId = 'page-home';

export function createSeedWorkspace(): Workspace {
  return addPage({ blocks: {}, pages: [] }, initialPageId, 'Home');
}
