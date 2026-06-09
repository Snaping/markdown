import { useState } from 'react';

interface GistPanelProps {
  token: string;
  onTokenChange: (token: string) => void;
  loading: boolean;
  onPull: (gistId: string) => Promise<{ filename: string; content: string } | null>;
  onPush: (gistId: string | null, filename: string, description: string, isPublic: boolean) => Promise<string>;
  onClose: () => void;
}

export default function GistPanel({
  token,
  onTokenChange,
  loading,
  onPull,
  onPush,
  onClose,
}: GistPanelProps) {
  const [gistId, setGistId] = useState('');
  const [filename, setFilename] = useState('document.md');
  const [description, setDescription] = useState('Updated via Markdown Collab Editor');
  const [isPublic, setIsPublic] = useState(false);
  const [tab, setTab] = useState<'pull' | 'push'>('pull');

  const handlePull = async () => {
    if (!gistId.trim()) return;
    try {
      await onPull(gistId.trim());
      onClose();
    } catch (e: any) {
      alert('Pull failed: ' + e.message);
    }
  };

  const handlePush = async () => {
    if (!filename.trim()) return;
    try {
      const targetGistId = gistId.trim() || null;
      await onPush(targetGistId, filename.trim(), description.trim(), isPublic);
      onClose();
    } catch (e: any) {
      alert('Push failed: ' + e.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>GitHub Gist</h2>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            className={`toolbar-btn ${tab === 'pull' ? 'active' : ''}`}
            onClick={() => setTab('pull')}
          >
            Pull from Gist
          </button>
          <button
            className={`toolbar-btn ${tab === 'push' ? 'active' : ''}`}
            onClick={() => setTab('push')}
          >
            Push to Gist
          </button>
        </div>

        <div className="gist-panel">
          <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            GitHub Personal Access Token (optional, for private gists)
          </label>
          <input
            className="gist-input"
            type="password"
            value={token}
            onChange={(e) => onTokenChange(e.target.value)}
            placeholder="ghp_xxxxxxxxxxxx"
          />
          <div className="gist-token-hint">
            <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer">
              Create a token
            </a>
            {' '}with `gist` scope
          </div>

          {tab === 'pull' && (
            <>
              <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Gist ID or URL
              </label>
              <input
                className="gist-input"
                type="text"
                value={gistId}
                onChange={(e) => setGistId(e.target.value)}
                placeholder="e.g., abc123def456 or https://gist.github.com/user/abc123def456"
              />
              <div className="modal-actions">
                <button className="toolbar-btn" onClick={onClose}>Cancel</button>
                <button
                  className="toolbar-btn active"
                  onClick={handlePull}
                  disabled={loading || !gistId.trim()}
                >
                  {loading ? 'Loading...' : 'Pull'}
                </button>
              </div>
            </>
          )}

          {tab === 'push' && (
            <>
              <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Gist ID (leave empty to create new)
              </label>
              <input
                className="gist-input"
                type="text"
                value={gistId}
                onChange={(e) => setGistId(e.target.value)}
                placeholder="Leave empty to create a new gist"
              />
              <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Filename
              </label>
              <input
                className="gist-input"
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="document.md"
              />
              <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Description
              </label>
              <input
                className="gist-input"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Gist description"
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                Public gist
              </label>
              <div className="modal-actions">
                <button className="toolbar-btn" onClick={onClose}>Cancel</button>
                <button
                  className="toolbar-btn active"
                  onClick={handlePush}
                  disabled={loading || !filename.trim()}
                >
                  {loading ? 'Pushing...' : 'Push'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}