const DRAFT_KEY = 'markdown-collab-draft';
const VERSIONS_KEY = 'markdown-collab-versions';

export interface VersionRecord {
  id: number;
  content: string;
  timestamp: number;
  description: string;
}

export function loadDraft(): string {
  try {
    const draft = localStorage.getItem(DRAFT_KEY);
    return draft || '# Welcome to Markdown Collab Editor\n\nStart typing to collaborate in real-time!\n';
  } catch {
    return '# Welcome to Markdown Collab Editor\n\nStart typing to collaborate in real-time!\n';
  }
}

export function saveDraft(content: string): void {
  try {
    localStorage.setItem(DRAFT_KEY, content);
  } catch {
    console.warn('Failed to save draft to localStorage');
  }
}

export function loadVersions(): VersionRecord[] {
  try {
    const raw = localStorage.getItem(VERSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveVersions(versions: VersionRecord[]): void {
  try {
    localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
  } catch {
    console.warn('Failed to save versions to localStorage');
  }
}

export function createVersion(content: string, description: string): VersionRecord {
  const versions = loadVersions();
  const newVersion: VersionRecord = {
    id: versions.length > 0 ? versions[versions.length - 1].id + 1 : 1,
    content,
    timestamp: Date.now(),
    description,
  };
  versions.push(newVersion);
  saveVersions(versions);
  return newVersion;
}