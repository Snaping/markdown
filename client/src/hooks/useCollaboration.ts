import { useCallback, useEffect, useRef, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { loadDraft } from '../utils/storage';

const WS_URL = 'ws://localhost:3001';
const CURSOR_COLORS = [
  'var(--cursor-user-1)',
  'var(--cursor-user-2)',
  'var(--cursor-user-3)',
  'var(--cursor-user-4)',
  'var(--cursor-user-5)',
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
      if (event.status === 'connected' && ytext.toString() === '') {
        const draft = loadDraft();
        if (draft && draft !== '# Welcome to Markdown Collab Editor\n\nStart typing to collaborate in real-time!\n') {
          ytext.delete(0, ytext.length);
          ytext.insert(0, draft);
        }
      }
    });

    const handleUpdate = () => {
      setSyncedContent(ytext.toString());
    };

    ytext.observe(handleUpdate);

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
      provider.disconnect();
      ydoc.destroy();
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