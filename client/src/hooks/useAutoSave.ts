import { useCallback, useEffect, useRef } from 'react';
import { saveDraft, createVersion, loadVersions, type VersionRecord } from '../utils/storage';

export function useAutoSave(
  content: string,
  setVersions: (v: VersionRecord[]) => void
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Auto-save draft to localStorage with debounce
  useEffect(() => {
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
