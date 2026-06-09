import { useState, useMemo } from 'react';
import type { VersionRecord } from '../utils/storage';
import { computeDiff, diffToHtml } from '../utils/diff';

interface VersionTimelineProps {
  versions: VersionRecord[];
  currentContent: string;
  onRollback: (content: string) => void;
  onClose: () => void;
}

export default function VersionTimeline({
  versions,
  currentContent,
  onRollback,
  onClose,
}: VersionTimelineProps) {
  const [selectedA, setSelectedA] = useState<number | null>(null);
  const [selectedB, setSelectedB] = useState<number | null>(null);
  const [diffMode, setDiffMode] = useState<'single' | 'compare'>('single');

  const sortedVersions = useMemo(
    () => [...versions].sort((a, b) => b.id - a.id),
    [versions]
  );

  const diffResult = useMemo(() => {
    if (diffMode === 'single' && selectedA !== null) {
      const version = versions.find((v) => v.id === selectedA);
      if (version) {
        return computeDiff(version.content, currentContent);
      }
    }
    if (diffMode === 'compare' && selectedA !== null && selectedB !== null) {
      const vA = versions.find((v) => v.id === selectedA);
      const vB = versions.find((v) => v.id === selectedB);
      if (vA && vB) {
        return computeDiff(vA.content, vB.content);
      }
    }
    return null;
  }, [diffMode, selectedA, selectedB, versions, currentContent]);

  const handleRollback = (version: VersionRecord) => {
    onRollback(version.content);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Version History</h2>

        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button
            className={`toolbar-btn ${diffMode === 'single' ? 'active' : ''}`}
            onClick={() => { setDiffMode('single'); setSelectedA(null); setSelectedB(null); }}
          >
            Diff with Current
          </button>
          <button
            className={`toolbar-btn ${diffMode === 'compare' ? 'active' : ''}`}
            onClick={() => { setDiffMode('compare'); setSelectedA(null); setSelectedB(null); }}
          >
            Compare Two Versions
          </button>
        </div>

        <div className="version-timeline">
          {sortedVersions.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>
              No versions saved yet. Click "Save" in the toolbar to create one.
            </div>
          ) : (
            sortedVersions.map((version) => {
              const isSelected =
                selectedA === version.id || selectedB === version.id;
              const isA = selectedA === version.id;
              const isB = selectedB === version.id;

              return (
                <div
                  key={version.id}
                  className={`version-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    if (diffMode === 'single') {
                      setSelectedA(version.id);
                    } else {
                      if (selectedA === null) {
                        setSelectedA(version.id);
                      } else if (selectedB === null && selectedA !== version.id) {
                        setSelectedB(version.id);
                      } else {
                        setSelectedA(version.id);
                        setSelectedB(null);
                      }
                    }
                  }}
                >
                  <span className="version-index">
                    {isA ? 'A' : isB ? 'B' : `#${version.id}`}
                  </span>
                  <span className="version-time">
                    {new Date(version.timestamp).toLocaleString()}
                  </span>
                  <span className="version-preview">
                    {version.content.slice(0, 50).replace(/\n/g, ' ')}...
                  </span>
                  <button
                    className="toolbar-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRollback(version);
                    }}
                  >
                    Rollback
                  </button>
                </div>
              );
            })
          )}
        </div>

        {diffResult && (
          <div style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
              Diff Result
            </h3>
            <div
              className="diff-container"
              dangerouslySetInnerHTML={{ __html: diffToHtml(diffResult) }}
            />
          </div>
        )}

        <div className="modal-actions">
          <button className="toolbar-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}