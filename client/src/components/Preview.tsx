import { useMemo } from 'react';
import { renderMarkdown } from '../utils/markdown';

interface PreviewProps {
  content: string;
}

export default function Preview({ content }: PreviewProps) {
  const html = useMemo(() => renderMarkdown(content), [content]);

  return (
    <div
      className="markdown-preview"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}