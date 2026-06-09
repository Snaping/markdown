import { useState, useCallback } from 'react';

interface GistFile {
  filename: string;
  content: string;
}

interface GistData {
  id: string;
  description: string;
  files: Record<string, GistFile>;
  html_url: string;
}

export function useGist() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('github-gist-token') || '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);

  const setAndSaveToken = useCallback((t: string) => {
    setToken(t);
    try {
      localStorage.setItem('github-gist-token', t);
    } catch {
      // ignore
    }
  }, []);

  const pullGist = useCallback(
    async (gistId: string): Promise<{ filename: string; content: string } | null> => {
      setLoading(true);
      try {
        const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' };
        if (token) {
          headers.Authorization = `token ${token}`;
        }

        const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
        if (!res.ok) {
          throw new Error(`Failed to fetch gist: ${res.statusText}`);
        }

        const data: GistData = await res.json();
        const firstFile = Object.values(data.files)[0];
        if (!firstFile) {
          throw new Error('Gist has no files');
        }

        return { filename: firstFile.filename, content: firstFile.content };
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  const pushGist = useCallback(
    async (
      gistId: string | null,
      filename: string,
      content: string,
      description: string,
      isPublic: boolean
    ): Promise<string> => {
      setLoading(true);
      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        };
        if (token) {
          headers.Authorization = `token ${token}`;
        }

        const body = {
          description,
          public: isPublic,
          files: {
            [filename]: { content },
          },
        };

        const method = gistId ? 'PATCH' : 'POST';
        const url = gistId
          ? `https://api.github.com/gists/${gistId}`
          : 'https://api.github.com/gists';

        const res = await fetch(url, {
          method,
          headers,
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          throw new Error(`Failed to push gist: ${res.statusText}`);
        }

        const data: GistData = await res.json();
        return data.html_url;
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  return { token, setAndSaveToken, loading, pullGist, pushGist };
}