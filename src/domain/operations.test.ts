import { describe, it, expect } from 'vitest';
import type { Workspace } from './model';
import { createBlock } from './model';
import {
  requireBlock,
  findParent,
  setText,
  setType,
  toggleChecked,
  insertAfter,
  appendChild,
  removeBlock,
  splitBlock,
  mergeWithPrevious,
  indentBlock,
  outdentBlock,
  moveBlock,
  addPage,
  continuationType,
} from './operations';

function makeWorkspace(): Workspace {
  return {
    blocks: {
      'page-1': {
        id: 'page-1',
        type: 'page',
        text: 'Doc',
        checked: false,
        children: ['b-1', 'b-2', 'b-4'],
      },
      'b-1': { id: 'b-1', type: 'paragraph', text: 'Alpha', checked: false, children: [] },
      'b-2': { id: 'b-2', type: 'todo', text: 'Task', checked: false, children: ['b-3'] },
      'b-3': { id: 'b-3', type: 'paragraph', text: 'Nested', checked: false, children: [] },
      'b-4': { id: 'b-4', type: 'paragraph', text: 'Omega', checked: false, children: [] },
    },
    pages: ['page-1'],
  };
}

describe('requireBlock', () => {
  it('returns the block when present', () => {
    const ws = makeWorkspace();
    expect(requireBlock(ws, 'b-1')).toBe(ws.blocks['b-1']);
  });

  it('throws when block is missing', () => {
    const ws = makeWorkspace();
    expect(() => requireBlock(ws, 'missing')).toThrow();
  });
});

describe('findParent', () => {
  it('returns the parent block', () => {
    const ws = makeWorkspace();
    const parent = findParent(ws, 'b-3');
    expect(parent?.id).toBe('b-2');
  });

  it('returns undefined for top-level blocks', () => {
    const ws = makeWorkspace();
    expect(findParent(ws, 'b-1')).toBeUndefined();
  });

  it('returns unknown block as undefined', () => {
    const ws = makeWorkspace();
    expect(findParent(ws, 'ghost')).toBeUndefined();
  });
});

describe('setText', () => {
  it('updates only the target block text', () => {
    const ws = makeWorkspace();
    const result = setText(ws, 'b-1', 'Updated');
    expect(result.blocks['b-1']!.text).toBe('Updated');
    expect(ws.blocks['b-1']!.text).toBe('Alpha');
  });

  it('preserves other blocks unchanged', () => {
    const ws = makeWorkspace();
    const result = setText(ws, 'b-1', 'Updated');
    expect(result.blocks['b-2']).toBe(ws.blocks['b-2']);
  });
});

describe('setType', () => {
  it('changes the block type', () => {
    const ws = makeWorkspace();
    const result = setType(ws, 'b-1', 'heading1');
    expect(result.blocks['b-1']!.type).toBe('heading1');
    expect(ws.blocks['b-1']!.type).toBe('paragraph');
  });
});

describe('toggleChecked', () => {
  it('flips checked from false to true', () => {
    const ws = makeWorkspace();
    const result = toggleChecked(ws, 'b-2');
    expect(result.blocks['b-2']!.checked).toBe(true);
  });

  it('flips checked from true to false', () => {
    const ws = makeWorkspace();
    const once = toggleChecked(ws, 'b-2');
    const twice = toggleChecked(once, 'b-2');
    expect(twice.blocks['b-2']!.checked).toBe(false);
  });
});

describe('insertAfter', () => {
  it('inserts the new block after the reference in the parent children', () => {
    const ws = makeWorkspace();
    const newBlock = createBlock('b-new', 'paragraph', 'New');
    const result = insertAfter(ws, 'b-1', newBlock);
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-new', 'b-2', 'b-4']);
    expect(result.blocks['b-new']).toBe(newBlock);
  });

  it('throws if reference block does not exist', () => {
    const ws = makeWorkspace();
    const newBlock = createBlock('b-new');
    expect(() => insertAfter(ws, 'ghost', newBlock)).toThrow();
  });
});

describe('appendChild', () => {
  it('appends a child to the parent', () => {
    const ws = makeWorkspace();
    const child = createBlock('b-child', 'paragraph', 'Child');
    const result = appendChild(ws, 'b-1', child);
    expect(result.blocks['b-1']!.children).toEqual(['b-child']);
    expect(result.blocks['b-child']).toBe(child);
  });
});

describe('removeBlock', () => {
  it('removes the block and its descendants', () => {
    const ws = makeWorkspace();
    const result = removeBlock(ws, 'b-2');
    expect(result.blocks['b-2']).toBeUndefined();
    expect(result.blocks['b-3']).toBeUndefined();
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-4']);
  });

  it('removes the block id from workspace when it is a page', () => {
    const ws = makeWorkspace();
    const result = removeBlock(ws, 'page-1');
    expect(result.pages).toEqual([]);
  });
});

describe('splitBlock', () => {
  it('splits text at offset, creating a new block after the original', () => {
    const ws = makeWorkspace();
    const result = splitBlock(ws, 'b-1', 5, 'b-split');
    expect(result.blocks['b-1']!.text).toBe('Alpha');
    expect(result.blocks['b-split']!.text).toBe('');
    expect(result.blocks['b-split']!.type).toBe('paragraph');
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-split', 'b-2', 'b-4']);
  });

  it('splits multi-character text', () => {
    const ws = makeWorkspace();
    const result = splitBlock(ws, 'b-1', 2, 'b-split');
    expect(result.blocks['b-1']!.text).toBe('Al');
    expect(result.blocks['b-split']!.text).toBe('pha');
  });
});

describe('mergeWithPrevious', () => {
  it('merges text into previous sibling and removes current block', () => {
    const ws = makeWorkspace();
    const result = mergeWithPrevious(ws, 'b-4');
    expect(result.blocks['b-1']!.text).toBe('AlphaOmega');
    expect(result.blocks['b-4']).toBeUndefined();
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-2']);
  });

  it('is a no-op when there is no previous sibling', () => {
    const ws = makeWorkspace();
    const result = mergeWithPrevious(ws, 'b-1');
    expect(result).toBe(ws);
  });
});

describe('indentBlock', () => {
  it('moves block under its previous sibling', () => {
    const ws = makeWorkspace();
    const result = indentBlock(ws, 'b-4');
    expect(result.blocks['b-2']!.children).toEqual(['b-3', 'b-4']);
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-2']);
  });

  it('is a no-op when there is no previous sibling', () => {
    const ws = makeWorkspace();
    const result = indentBlock(ws, 'b-1');
    expect(result).toBe(ws);
  });
});

describe('outdentBlock', () => {
  it('moves block to be a sibling of its parent', () => {
    const ws = makeWorkspace();
    const result = outdentBlock(ws, 'b-3');
    expect(result.blocks['b-2']!.children).toEqual([]);
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-2', 'b-3', 'b-4']);
  });

  it('is a no-op when block is already top-level', () => {
    const ws = makeWorkspace();
    const result = outdentBlock(ws, 'b-1');
    expect(result).toBe(ws);
  });
});

describe('moveBlock', () => {
  it('moves block up among siblings', () => {
    const ws = makeWorkspace();
    const result = moveBlock(ws, 'b-4', 'up');
    expect(result.blocks['page-1']!.children).toEqual(['b-1', 'b-4', 'b-2']);
  });

  it('moves block down among siblings', () => {
    const ws = makeWorkspace();
    const result = moveBlock(ws, 'b-1', 'down');
    expect(result.blocks['page-1']!.children).toEqual(['b-2', 'b-1', 'b-4']);
  });

  it('is a no-op when moving up at the top', () => {
    const ws = makeWorkspace();
    const result = moveBlock(ws, 'b-1', 'up');
    expect(result).toBe(ws);
  });

  it('is a no-op when moving down at the bottom', () => {
    const ws = makeWorkspace();
    const result = moveBlock(ws, 'b-4', 'down');
    expect(result).toBe(ws);
  });
});

describe('addPage', () => {
  it('creates a page block and registers it', () => {
    const ws = makeWorkspace();
    const result = addPage(ws, 'page-2', 'Second');
    expect(result.blocks['page-2']!.type).toBe('page');
    expect(result.blocks['page-2']!.text).toBe('Second');
    expect(result.pages).toEqual(['page-1', 'page-2']);
  });
});

describe('continuationType', () => {
  it.each([
    ['paragraph', 'paragraph'],
    ['heading1', 'paragraph'],
    ['heading2', 'paragraph'],
    ['heading3', 'paragraph'],
    ['bulleted', 'bulleted'],
    ['numbered', 'numbered'],
    ['todo', 'todo'],
    ['quote', 'paragraph'],
    ['divider', 'paragraph'],
    ['page', 'paragraph'],
  ] as const)('on %s returns %s', (input, expected) => {
    expect(continuationType(input)).toBe(expected);
  });
});
