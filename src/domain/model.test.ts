import { describe, it, expect } from 'vitest';
import { blockTypes, createBlock } from './model';

describe('blockTypes', () => {
  it('contains all eleven block types', () => {
    expect(blockTypes).toEqual([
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
    ]);
  });
});

describe('createBlock', () => {
  it('defaults to paragraph with empty text', () => {
    const block = createBlock('b-1');
    expect(block.id).toBe('b-1');
    expect(block.type).toBe('paragraph');
    expect(block.text).toBe('');
    expect(block.checked).toBe(false);
    expect(block.children).toEqual([]);
  });

  it('accepts type and text overrides', () => {
    const block = createBlock('b-2', 'heading1', 'Hello');
    expect(block.type).toBe('heading1');
    expect(block.text).toBe('Hello');
  });

  it('returns a new object each call', () => {
    const a = createBlock('x');
    const b = createBlock('x');
    expect(a).not.toBe(b);
  });
});
