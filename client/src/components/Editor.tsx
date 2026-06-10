import { useEffect, useRef } from 'react';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { syntaxHighlighting, defaultHighlightStyle, bracketMatching } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { yCollab } from 'y-codemirror.next';
import * as Y from 'yjs';
import type { RemoteCursor } from '../hooks/useCollaboration';

interface EditorProps {
  ytext: Y.Text | null;
  awareness: any;
  remoteCursors: RemoteCursor[];
}

export default function Editor({
  ytext,
  awareness,
  remoteCursors,
}: EditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  useEffect(() => {
    if (!editorRef.current || !ytext) return;

    const undoManager = new Y.UndoManager(ytext);

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      bracketMatching(),
      syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
      oneDark,
      keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      yCollab(ytext, awareness, { undoManager }),
    ];

    const state = EditorState.create({
      doc: ytext.toString(),
      extensions,
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [ytext, awareness]);

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <div ref={editorRef} style={{ height: '100%' }} />
      {remoteCursors.map((cursor) => (
        <div
          key={cursor.clientId}
          className="cursor-label"
          style={{
            backgroundColor: cursor.color,
            color: '#1e1e2e',
          }}
        >
          {cursor.userName}
        </div>
      ))}
    </div>
  );
}