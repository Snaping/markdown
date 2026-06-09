import html2pdf from 'html2pdf.js';

export async function exportToPdf(markdownHtml: string): Promise<void> {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = markdownHtml;
  wrapper.style.cssText = `
    padding: 40px;
    max-width: 800px;
    margin: 0 auto;
    font-family: 'Inter', -apple-system, sans-serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1e1e2e;
    background: #ffffff;
  `;

  const style = document.createElement('style');
  style.textContent = `
    h1 { font-size: 2em; border-bottom: 2px solid #e0e0e0; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #e0e0e0; padding-bottom: 0.3em; }
    h3 { font-size: 1.25em; }
    pre { background: #f5f5f5; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; overflow-x: auto; }
    code { background: #f5f5f5; padding: 0.2em 0.4em; border-radius: 4px; font-family: 'JetBrains Mono', monospace; font-size: 0.9em; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #89b4fa; padding: 0.5em 1em; background: #f8f8f8; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #e0e0e0; padding: 8px 12px; }
    th { background: #f5f5f5; }
    img { max-width: 100%; }
  `;

  wrapper.prepend(style);
  document.body.appendChild(wrapper);

  try {
    await html2pdf().set({
      margin: [10, 10, 10, 10],
      filename: 'markdown-export.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    }).from(wrapper).save();
  } finally {
    document.body.removeChild(wrapper);
  }
}

export function exportToHtml(markdownHtml: string): void {
  const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Markdown Export</title>
  <style>
    body {
      max-width: 860px;
      margin: 0 auto;
      padding: 40px;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 15px;
      line-height: 1.8;
      color: #1e1e2e;
    }
    h1 { font-size: 2em; border-bottom: 2px solid #e0e0e0; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #e0e0e0; padding-bottom: 0.3em; }
    h3 { font-size: 1.25em; }
    pre { background: #f5f5f5; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; overflow-x: auto; }
    code { background: #f5f5f5; padding: 0.2em 0.4em; border-radius: 4px; font-family: 'JetBrains Mono', monospace; font-size: 0.9em; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #89b4fa; padding: 0.5em 1em; background: #f8f8f8; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #e0e0e0; padding: 8px 12px; }
    th { background: #f5f5f5; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  ${markdownHtml}
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'markdown-export.html';
  a.click();
  URL.revokeObjectURL(url);
}