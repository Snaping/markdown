import { useCallback, useEffect, useState } from 'react';
import { useCollaboration } from './hooks/useCollaboration';
import { useAutoSave } from './hooks/useAutoSave';
import { useGist } from './hooks/useGist';
import { loadVersions, type VersionRecord } from './utils/storage';
import Editor from './components/Editor';
import Preview from './components/Preview';
import Toolbar from './components/Toolbar';
import VersionTimeline from './components/VersionTimeline';
import GistPanel from './components/GistPanel';
import StatusBar from './components/StatusBar';

type ViewMode = 'split' | 'edit' | 'preview';

const DEFAULT_ROOM = 'markdown-collab-room';

function generateUserName(): string {
  const adjectives = ['Swift', 'Clever', 'Bright', 'Noble', 'Bold', 'Calm', 'Eager', 'Keen'];
  const nouns = ['Fox', 'Owl', 'Bear', 'Wolf', 'Hawk', 'Lynx', 'Deer', 'Seal'];
  const a = adjectives[Math.floor(Math.random() * adjectives.length)];
  const n = nouns[Math.floor(Math.random() * nouns.length)];
  return `${a}${n}${Math.floor(Math.random() * 100)}`;
}

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [versions, setVersions] = useState<VersionRecord[]>([]);
  const [roomName, setRoomName] = useState(DEFAULT_ROOM);
  const [userName] = useState(generateUserName);
  const [showVersions, setShowVersions] = useState(false);
  const [showGist, setShowGist] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    connected,
    ready,
    syncedContent,
    remoteUsers,
    ytext,
    awareness,
    syncContent,
  } = useCollaboration(roomName, userName);

  const { saveVersion } = useAutoSave(syncedContent, setVersions);

  const gist = useGist();

  // Load versions on mount
  useEffect(() => {
    setVersions(loadVersions());
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleExportPdf = useCallback(() => {
    import('./utils/export').then(({ exportToPdf }) => {
      import('./utils/markdown').then(({ renderMarkdown }) => {
        const html = renderMarkdown(syncedContent);
        exportToPdf(html).catch(() => showToast('PDF export failed', 'error'));
      });
    });
  }, [syncedContent, showToast]);

  const handleExportHtml = useCallback(() => {
    import('./utils/export').then(({ exportToHtml }) => {
      import('./utils/markdown').then(({ renderMarkdown }) => {
        const html = renderMarkdown(syncedContent);
        exportToHtml(html);
        showToast('HTML exported successfully');
      });
    });
  }, [syncedContent, showToast]);

  const handleSaveVersion = useCallback(() => {
    const description = new Date().toLocaleString();
    saveVersion(description);
    showToast('Version saved');
  }, [saveVersion, showToast]);

  const handleRollback = useCallback(
    (versionContent: string) => {
      syncContent(versionContent);
      showToast('Rolled back to selected version');
      setShowVersions(false);
    },
    [syncContent, showToast]
  );

  const handlePullGist = useCallback(
    async (gistId: string) => {
      const result = await gist.pullGist(gistId);
      if (result) {
        syncContent(result.content);
        showToast(`Pulled from gist: ${result.filename}`);
      }
      return result;
    },
    [gist, syncContent, showToast]
  );

  const handlePushGist = useCallback(
    async (gistId: string | null, filename: string, description: string, isPublic: boolean) => {
      const url = await gist.pushGist(gistId, filename, syncedContent, description, isPublic);
      showToast(`Pushed to gist: ${url}`);
      return url;
    },
    [gist, syncedContent, showToast]
  );

  return (
    <div className="app-container">
      <Toolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onExportPdf={handleExportPdf}
        onExportHtml={handleExportHtml}
        onSaveVersion={handleSaveVersion}
        onShowVersions={() => setShowVersions(true)}
        onShowGist={() => setShowGist(true)}
        remoteUsers={remoteUsers}
      />
      <div className="room-input">
        <label>Room:</label>
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="Enter room name..."
        />
      </div>
      <div className="main-content">
        <div
          className={`pane pane-editor ${
            viewMode === 'preview' ? 'pane-hidden' : viewMode === 'edit' ? 'pane-full' : ''
          }`}
        >
          {ready && (
            <Editor
              ytext={ytext.current!}
              awareness={awareness.current!}
            />
          )}
        </div>
        <div
          className={`pane pane-preview ${
            viewMode === 'edit' ? 'pane-hidden' : viewMode === 'preview' ? 'pane-full' : ''
          }`}
        >
          <Preview content={syncedContent} />
        </div>
      </div>
      <StatusBar
        connected={connected}
        roomName={roomName}
        wordCount={syncedContent.length}
        versionsCount={versions.length}
      />

      {showVersions && (
        <VersionTimeline
          versions={versions}
          currentContent={syncedContent}
          onRollback={handleRollback}
          onClose={() => setShowVersions(false)}
        />
      )}

      {showGist && (
        <GistPanel
          token={gist.token}
          onTokenChange={gist.setAndSaveToken}
          loading={gist.loading}
          onPull={handlePullGist}
          onPush={handlePushGist}
          onClose={() => setShowGist(false)}
        />
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
