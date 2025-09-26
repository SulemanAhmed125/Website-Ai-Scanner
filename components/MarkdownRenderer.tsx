import React from 'react';

// This function will parse inline markdown like **bold** and `code`
const applyInlineFormatting = (text: string): React.ReactNode => {
  const segments = text
    .split(/(\*\*.*?\*\*)/g) // Split by bold syntax
    .flatMap(part => part.split(/(`.*?`)/g)); // Then split by code syntax

  return segments.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="bg-slate-200 dark:bg-slate-700 text-sky-600 dark:text-sky-300 font-mono text-xs py-0.5 px-1.5 rounded-md">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  // Split the content into blocks separated by one or more empty lines
  const blocks = content.split(/\n\s*\n/);

  return (
    <>
      {blocks.map((block, blockIndex) => {
        const lines = block.split('\n');

        // Check for unordered lists (all lines must start with * or -)
        const isUnorderedList = lines.every(line => /^\s*[\*\-]\s/.test(line));
        if (isUnorderedList) {
          return (
            <ul key={blockIndex} className="list-disc list-inside space-y-1 my-2">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>{applyInlineFormatting(line.trim().substring(2))}</li>
              ))}
            </ul>
          );
        }

        // Check for ordered lists (all lines must start with 1., 2., etc.)
        const isOrderedList = lines.every(line => /^\s*\d+\.\s/.test(line));
        if (isOrderedList) {
          return (
            <ol key={blockIndex} className="list-decimal list-inside space-y-1 my-2">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>{applyInlineFormatting(line.trim().replace(/^\d+\.\s/, ''))}</li>
              ))}
            </ol>
          );
        }
        
        // Default to a paragraph block. We'll join lines with <br />
        return (
          <p key={blockIndex}>
            {lines.map((line, lineIndex) => (
              <React.Fragment key={lineIndex}>
                {applyInlineFormatting(line)}
                {lineIndex < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
};

export default MarkdownRenderer;