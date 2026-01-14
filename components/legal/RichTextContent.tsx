'use client';

import { useMemo } from 'react';
import { lexicalToHtml } from '@/lib/utils/richtext';
import type { LexicalContent } from '@/lib/utils/richtext';

interface RichTextContentProps {
  content: LexicalContent | string;
  className?: string;
}

/**
 * Component to render Lexical rich text content as HTML
 * Safely renders the HTML using dangerouslySetInnerHTML
 * Content comes from trusted PayloadCMS admin panel
 */
export default function RichTextContent({
  content,
  className = '',
}: RichTextContentProps) {
  // Convert Lexical content to HTML
  const html = useMemo(() => lexicalToHtml(content), [content]);

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
