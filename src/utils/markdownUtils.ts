import React from 'react';

/**
 * Simple utility to convert markdown-style links to clickable HTML
 */

export const parseMarkdownLinks = (text: string): JSX.Element => {
  // Regular expression to find markdown-style links [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  
  // Split the text into parts, keeping track of links
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    
    // Add the clickable link
    const linkText = match[1];
    const url = match[2];
    parts.push(
      React.createElement('a', {
        key: match.index,
        href: url,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: 'text-blue-600 hover:text-blue-800 underline font-medium'
      }, linkText)
    );
    
    lastIndex = match.index + match[0].length;
  }
  
  // Add remaining text after the last link
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  
  // If no links were found, return the original text
  if (parts.length === 0) {
    return React.createElement('span', {}, text);
  }
  
  return React.createElement('span', {}, parts);
};

/**
 * Convert text with markdown-style formatting to JSX
 */
export const renderMessageText = (text: string): JSX.Element => {
  // First handle links
  const withLinks = parseMarkdownLinks(text);
  
  // Return the processed content
  return React.createElement('div', { className: 'whitespace-pre-wrap' }, withLinks);
};
