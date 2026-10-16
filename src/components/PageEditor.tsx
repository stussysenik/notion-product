import { useStore } from '@nanostores/react';
import { setText } from '../domain/operations';
import { commit } from '../store/editor';
import { $workspace } from '../store/editor';
import { BlockList } from './BlockNode';
import { Editable } from './Editable';
import styles from './PageEditor.module.css';

export interface PageEditorProps {
  pageId: string;
}

export function PageEditor({ pageId }: PageEditorProps) {
  const ws = useStore($workspace);
  const page = ws.blocks[pageId];

  if (!page) return null;

  const onTitleChange = (text: string) => {
    const current = $workspace.get();
    const next = setText(current, pageId, text);
    commit(next, pageId);
  };

  return (
    <div className={styles.editor}>
      <Editable
        value={page.text}
        onChange={onTitleChange}
        placeholder="Untitled"
        className={styles.title}
      />
      <BlockList childrenIds={page.children} />
    </div>
  );
}
