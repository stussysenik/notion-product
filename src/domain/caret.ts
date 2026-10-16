export function setCaret(node: Node, offset: number): void {
  const range = document.createRange();
  const sel = window.getSelection();
  range.setStart(node, offset);
  range.collapse(true);
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function getCaret(): { node: Node; offset: number } | null {
  const sel = window.getSelection();
  if (!sel?.rangeCount) return null;
  const range = sel.getRangeAt(0);
  return { node: range.startContainer, offset: range.startOffset };
}
