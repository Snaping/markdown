import { useCallback, useEffect, useRef, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { loadDraft } from '../utils/storage';

const WS_URL = 'ws://localhost:3001';
const CURSOR_COLORS = [
  '#f38ba8',
  '#89b4fa',
  '#a6e3a1',
  '#f9e2af',
  '#cba6f7',
];

export interface RemoteCursor {
  clientId: number;
  userName: string;
  color: string;
  from: number;
  to: number;
}

export interface RemoteUser {
  clientId: number;
  userName: string;
  color: string;
}

export function useCollaboration(roomName: string, userName: string) {
  const ydocRef = useRef<Y.Doc | null>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);
  const ytextRef = useRef<Y.Text | null>(null);
  const awarenessRef = useRef<any>(null);

  const [connected, setConnected] = useState(false);
  const [ready, setReady] = useState(false);
  const [remoteCursors, setRemoteCursors] = useState<RemoteCursor[]>([]);
  const [remoteUsers, setRemoteUsers] = useState<RemoteUser[]>([]);
  const [syncedContent, setSyncedContent] = useState<string>('');

  const userColorRef = useRef(CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]);

  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const ytext = ydoc.getText('content');
    ytextRef.current = ytext;

    const provider = new WebsocketProvider(WS_URL, roomName, ydoc);
    providerRef.current = provider;

    const awareness = provider.awareness;
    awarenessRef.current = awareness;

    // Force re-render so components receive the populated refs
    setReady(true);

    const userColor = userColorRef.current;
    awareness.setLocalState({
      user: {
        name: userName,
        color: userColor,
      },
      cursor: null,
    });

    provider.on('status', (event: { status: string }) => {
      setConnected(event.status === 'connected');
    });

    const handleUpdate = () => {
      setSyncedContent(ytext.toString());
    };

    ytext.observe(handleUpdate);

    // Wait for initial sync with server before inserting local draft.
    // This prevents duplication when the server already has document content.
    provider.once('sync', () => {
      if (ytext.length === 0) {
        const draft = loadDraft();
        if (draft) {
          ytext.insert(0, draft);
        }
      }
      // Always update syncedContent after sync completes
      setSyncedContent(ytext.toString());
    });

    const handleAwareness = () => {
      const states = awareness.getStates();
      const cursors: RemoteCursor[] = [];
      const users: RemoteUser[] = [];

      states.forEach((state: any, clientId: number) => {
        if (clientId !== ydoc.clientID && state.user) {
          users.push({
            clientId,
            userName: state.user.name || 'Anonymous',
            color: state.user.color || CURSOR_COLORS[0],
          });

          if (state.cursor && state.cursor.anchor !== undefined) {
            cursors.push({
              clientId,
              userName: state.user.name || 'Anonymous',
              color: state.user.color || CURSOR_COLORS[0],
              from: state.cursor.anchor,
              to: state.cursor.head || state.cursor.anchor,
            });
          }
        }
      });

      setRemoteCursors(cursors);
      setRemoteUsers(users);
    };

    awareness.on('change', handleAwareness);

    setSyncedContent(ytext.toString());

    return () => {
      ytext.unobserve(handleUpdate);
      awareness.off('change', handleAwareness);
      awareness.setLocalState(null);
      provider.disconnect();
      ydoc.destroy();
      setReady(false);
    };
  }, [roomName, userName]);

  const updateCursor = useCallback(
    (from: number, to: number) => {
      const awareness = awarenessRef.current;
      if (!awareness) return;
      awareness.setLocalStateField('cursor', { anchor: from, head: to });
    },
    []
  );

  const syncContent = useCallback(
    (content: string) => {
      const ytext = ytextRef.current;
      if (!ytext) return;
      if (ytext.toString() !== content) {
        ytext.delete(0, ytext.length);
        ytext.insert(0, content);
      }
    },
    []
  );

  return {
    connected,
    ready,
    syncedContent,
    remoteCursors,
    remoteUsers,
    ydoc: ydocRef,
    ytext: ytextRef,
    awareness: awarenessRef,
    updateCursor,
    syncContent,
  };
}