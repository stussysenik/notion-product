import type { Block, Workspace } from './model';
import type { BlockType } from './model';

export function requireBlock(ws: Workspace, id: string): Block {
  const block = ws.blocks[id];
  if (!block) {
    throw new Error(`Block "${id}" not found`);
  }
  return block;
}

export function findParent(ws: Workspace, id: string): Block | undefined {
  for (const block of Object.values(ws.blocks)) {
    if (block.type !== 'page' && block.children.includes(id)) {
      return block;
    }
  }
  return undefined;
}

function findContainer(ws: Workspace, id: string): Block | undefined {
  for (const block of Object.values(ws.blocks)) {
    if (block.children.includes(id)) {
      return block;
    }
  }
  return undefined;
}

export function setText(ws: Workspace, id: string, text: string): Workspace {
  const block = requireBlock(ws, id);
  if (block.text === text) return ws;
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [id]: { ...block, text },
    },
  };
}

export function setType(ws: Workspace, id: string, type: BlockType): Workspace {
  const block = requireBlock(ws, id);
  if (block.type === type) return ws;
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [id]: { ...block, type },
    },
  };
}

export function toggleChecked(ws: Workspace, id: string): Workspace {
  const block = requireBlock(ws, id);
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [id]: { ...block, checked: !block.checked },
    },
  };
}

export function insertAfter(ws: Workspace, refId: string, newBlock: Block): Workspace {
  if (!ws.blocks[refId]) {
    throw new Error(`Block "${refId}" not found`);
  }
  const parent = findContainer(ws, refId);
  if (!parent) {
    return ws;
  }
  const children = [...parent.children];
  const index = children.indexOf(refId);
  children.splice(index + 1, 0, newBlock.id);
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [newBlock.id]: newBlock,
      [parent.id]: { ...parent, children },
    },
  };
}

export function appendChild(ws: Workspace, parentId: string, child: Block): Workspace {
  const parent = requireBlock(ws, parentId);
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [child.id]: child,
      [parentId]: { ...parent, children: [...parent.children, child.id] },
    },
  };
}

export function removeBlock(ws: Workspace, id: string): Workspace {
  if (!ws.blocks[id]) return ws;

  const blockToRemove = ws.blocks[id];
  const idsToRemove = collectSubtreeIds(ws, id);
  const remainingBlocks: Record<string, Block> = {};

  for (const [bid, block] of Object.entries(ws.blocks)) {
    if (!idsToRemove.has(bid)) {
      remainingBlocks[bid] =
        bid === blockToRemove.id
          ? block
          : {
              ...block,
              children: block.children.filter((c) => !idsToRemove.has(c)),
            };
    }
  }

  delete remainingBlocks[id];

  return {
    blocks: remainingBlocks,
    pages: blockToRemove.type === 'page' ? ws.pages.filter((p) => p !== id) : ws.pages,
  };

  function collectSubtreeIds(workspace: Workspace, rootId: string): Set<string> {
    const ids = new Set<string>();
    const stack = [rootId];
    while (stack.length > 0) {
      const current = stack.pop()!;
      ids.add(current);
      const block = workspace.blocks[current];
      if (block) {
        for (const child of block.children) {
          stack.push(child);
        }
      }
    }
    return ids;
  }
}

export function splitBlock(ws: Workspace, id: string, offset: number, newId: string): Workspace {
  const block = requireBlock(ws, id);
  const head = block.text.slice(0, offset);
  const tail = block.text.slice(offset);
  const newBlock = createBlockWithIdAndType(newId, block.type, tail);
  const updated = {
    ...ws,
    blocks: {
      ...ws.blocks,
      [id]: { ...block, text: head },
    },
  };
  return insertAfter(updated, id, newBlock);
}

function createBlockWithIdAndType(id: string, type: BlockType, text: string): Block {
  return { id, type, text, checked: false, children: [] };
}

export function mergeWithPrevious(ws: Workspace, id: string): Workspace {
  const container = findContainer(ws, id);
  if (!container) return ws;
  const index = container.children.indexOf(id);
  if (index <= 0) return ws;
  let prevIndex = index - 1;
  while (prevIndex >= 0) {
    const candidateId = container.children[prevIndex]!;
    if (requireBlock(ws, candidateId).children.length === 0) break;
    prevIndex--;
  }
  if (prevIndex < 0) return ws;
  const prevId = container.children[prevIndex]!;
  const block = requireBlock(ws, id);
  const prev = requireBlock(ws, prevId);
  const newBlocks = { ...ws.blocks };
  newBlocks[prevId] = {
    ...prev,
    text: prev.text + block.text,
    children: [...prev.children, ...block.children],
  };
  delete newBlocks[id];
  newBlocks[container.id] = {
    ...container,
    children: container.children.filter((c) => c !== id),
  };
  return { ...ws, blocks: newBlocks };
}

export function indentBlock(ws: Workspace, id: string): Workspace {
  const parent = findContainer(ws, id);
  if (!parent) return ws;
  const index = parent.children.indexOf(id);
  if (index <= 0) return ws;
  const prevId = parent.children[index - 1]!;
  const block = requireBlock(ws, id);
  const prev = requireBlock(ws, prevId);
  const newBlocks = { ...ws.blocks };
  newBlocks[prevId] = {
    ...prev,
    children: [...prev.children, id],
  };
  newBlocks[parent.id] = {
    ...parent,
    children: parent.children.filter((c) => c !== id),
  };
  newBlocks[id] = block;
  return { ...ws, blocks: newBlocks };
}

export function outdentBlock(ws: Workspace, id: string): Workspace {
  const parent = findContainer(ws, id);
  if (!parent) return ws;
  const grandparent = findContainer(ws, parent.id);
  if (!grandparent) return ws;
  const block = requireBlock(ws, id);
  const newBlocks = { ...ws.blocks };
  newBlocks[parent.id] = {
    ...parent,
    children: parent.children.filter((c) => c !== id),
  };
  const gpIndex = grandparent.children.indexOf(parent.id);
  const gpChildren = [...grandparent.children];
  gpChildren.splice(gpIndex + 1, 0, id);
  newBlocks[grandparent.id] = {
    ...grandparent,
    children: gpChildren,
  };
  newBlocks[id] = block;
  return { ...ws, blocks: newBlocks };
}

export function moveBlock(ws: Workspace, id: string, direction: 'up' | 'down'): Workspace {
  const parent = findContainer(ws, id);
  if (!parent) return ws;
  const children = parent.children;
  const index = children.indexOf(id);
  if (direction === 'up' && index <= 0) return ws;
  if (direction === 'down' && index >= children.length - 1) return ws;
  const swapWith = direction === 'up' ? children[index - 1]! : children[index + 1]!;
  const newChildren = [...children];
  newChildren[index] = swapWith;
  newChildren[direction === 'up' ? index - 1 : index + 1] = id;
  return {
    ...ws,
    blocks: {
      ...ws.blocks,
      [parent.id]: { ...parent, children: newChildren },
    },
  };
}

export function addPage(ws: Workspace, pageId: string, text: string): Workspace {
  const page = { id: pageId, type: 'page' as BlockType, text, checked: false, children: [] };
  return {
    blocks: {
      ...ws.blocks,
      [pageId]: page,
    },
    pages: [...ws.pages, pageId],
  };
}

export function continuationType(type: BlockType): BlockType {
  switch (type) {
    case 'bulleted':
    case 'numbered':
    case 'todo':
      return type;
    default:
      return 'paragraph';
  }
}

// Helper re-export for convenience (matches createBlock signature used in tests)
import { createBlock } from './model';
export { createBlock };
