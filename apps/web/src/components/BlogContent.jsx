import React, { useEffect } from 'react';
import DOMPurify from 'dompurify';

export default function BlogContent({ content, className = '' }) {
  useEffect(() => {
    console.log('[BlogContent] Component mounted');
    return () => {
      console.log('[BlogContent] Component unmounted');
    };
  }, []);

  console.log('[BlogContent] Raw content received:', content);

  // Configure DOMPurify to allow specific tags and attributes
  const sanitizedContent = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'p', 'a', 'ul', 'ol',
      'nl', 'li', 'b', 'i', 'strong', 'em', 'strike', 'code', 'hr', 'br', 'div',
      'table', 'thead', 'caption', 'tbody', 'tr', 'th', 'td', 'pre', 'img', 'span', 'mark'
    ],
    ALLOWED_ATTR: ['href', 'name', 'target', 'src', 'alt', 'class', 'style', 'data-color'],
  });

  console.log('[BlogContent] Sanitized content:', sanitizedContent);

  return (
    <div 
      className={`blog-content ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
}