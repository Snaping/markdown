import { diffWords } from 'diff';

export interface DiffLine {
  value: string;
  added?: boolean;
  removed?: boolean;
}

export function computeDiff(oldText: string, newText: string): DiffLine[] {
  return diffWords(oldText, newText);
}

export function diffToHtml(changes: DiffLine[]): string {
  return changes
    .map((part) => {
      if (part.added) {
        return `<span class="diff-added">${escapeHtml(part.value)}</span>`;
      }
      if (part.removed) {
        return `<span class="diff-removed">${escapeHtml(part.value)}</span>`;
      }
      return `<span class="diff-unchanged">${escapeHtml(part.value)}</span>`;
    })
    .join('');
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}