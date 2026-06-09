declare module '*.css' {
  const content: string;
  export default content;
}

declare module 'html2pdf.js' {
  interface Html2PdfInstance {
    set(options: Record<string, unknown>): Html2PdfInstance;
    from(element: HTMLElement): Html2PdfInstance;
    save(): Promise<void>;
  }
  function html2pdf(): Html2PdfInstance;
  export default html2pdf;
}