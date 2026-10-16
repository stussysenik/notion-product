export const blockTypes = [
  'page',
  'paragraph',
  'heading1',
  'heading2',
  'heading3',
  'bulleted',
  'numbered',
  'todo',
  'quote',
  'divider',
] as const;

export type BlockType = (typeof blockTypes)[number];

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked: boolean;
  children: string[];
}

export interface Workspace {
  blocks: Record<string, Block>;
  pages: string[];
}

export function createBlock(id: string, type: BlockType = 'paragraph', text = ''): Block {
  return { id, type, text, checked: false, children: [] };
}
