import { useStore } from '@nanostores/react';
import { addPage } from '../domain/operations';
import { commit } from '../store/editor';
import { $workspace } from '../store/editor';
import { $activePageId } from '../store/editor';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const ws = useStore($workspace);
  const activePageId = useStore($activePageId);

  const onNewPage = () => {
    const current = $workspace.get();
    const pageId = `page-${Date.now()}`;
    const next = addPage(current, pageId, 'Untitled');
    commit(next, pageId);
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2>Pages</h2>
        <button type="button" onClick={onNewPage} className={styles.newPage}>
          + New page
        </button>
      </div>
      <nav className={styles.list}>
        {ws.pages.map((pageId) => {
          const block = ws.blocks[pageId];
          if (!block || block.type !== 'page') return null;
          const active = activePageId === pageId;
          return (
            <button
              key={pageId}
              type="button"
              onClick={() => {
                $activePageId.set(pageId);
              }}
              className={`${styles.link} ${active ? styles.active : ''}`}
            >
              {block.text || 'Untitled'}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
