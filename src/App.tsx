import { useStore } from '@nanostores/react';
import { Sidebar } from './components/Sidebar';
import { PageEditor } from './components/PageEditor';
import { $activePageId } from './store/editor';
import styles from './components/App.module.css';

export default function App() {
  const activePageId = useStore($activePageId);

  return (
    <div className={styles.app}>
      <Sidebar />
      <main className={`${styles.pageArea} page-area`}>
        {activePageId ? <PageEditor pageId={activePageId} /> : null}
      </main>
    </div>
  );
}
