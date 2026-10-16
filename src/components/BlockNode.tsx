import { useState } from 'react';
import { useStore } from '@nanostores/react';
import type { Block } from '../domain/model';
import { setText, toggleChecked } from '../domain/operations';
import { commit } from '../store/editor';
import { $workspace } from '../store/editor';
import { Editable } from './Editable';
import styles from './BlockNode.module.css';

function TextBlock({ block }: { block: Block }) {
  const [local, setLocal] = useState(block.text);

  const onChange = (text: string) => {
    setLocal(text);
    const ws = $workspace.get();
    const next = setText(ws, block.id, text);
    commit(next, block.id);
  };

  return (
    <Editable
      value={local}
      onChange={onChange}
      placeholder="Type something…"
      className={styles.text}
    />
  );
}

function TodoBlock({ block }: { block: Block }) {
  const [local, setLocal] = useState(block.text);

  const onChange = (text: string) => {
    setLocal(text);
    const ws = $workspace.get();
    const next = setText(ws, block.id, text);
    commit(next, block.id);
  };

  const onToggle = () => {
    const ws = $workspace.get();
    const next = toggleChecked(ws, block.id);
    commit(next, block.id);
  };

  return (
    <div className={styles.todo}>
      <button
        type="button"
        aria-checked={block.checked}
        onClick={onToggle}
        className={styles.checkbox}
      >
        {block.checked ? '✓' : ''}
      </button>
      <Editable value={local} onChange={onChange} placeholder="To do…" className={styles.text} />
    </div>
  );
}

export function BlockNode({ block }: { block: Block }) {
  switch (block.type) {
    case 'todo':
      return <TodoBlock block={block} />;
    default:
      return <TextBlock block={block} />;
  }
}

export function BlockList({ childrenIds }: { childrenIds: string[] }) {
  const ws = useStore($workspace);
  return (
    <div className={styles.list}>
      {childrenIds.map((id) => {
        const block = ws.blocks[id];
        if (!block) return null;
        return <BlockNode key={id} block={block} />;
      })}
    </div>
  );
}
