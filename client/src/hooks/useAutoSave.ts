import { useCallback, useEffect, useRef } from 'react';
import { saveDraft, loadDraft, createVersion, loadVersions, type VersionRecord } from '../utils/storage';

export function useAutoSave(
  content: string,
  setContent: (c: string) => void,
  setVersions: (v: VersionRecord[]) => void
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      const draft = loadDraft();
      if (draft) {
        setContent(draft);
      }
      setVersions(loadVersions());
      initializedRef.current = true;
    }
  }, [setContent, setVersions]);

  useEffect(() => {
    if (!initializedRef.current) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      saveDraft(content);
    }, 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [content]);

  const saveVersion = useCallback(
    (description: string) => {
      const version = createVersion(content, description);
      setVersions(loadVersions());
      return version;
    },
    [content, setVersions]
  );

  return { saveVersion };
}