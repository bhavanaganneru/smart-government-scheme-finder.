import React from "react";

interface MarkdownViewerProps {
  content: string;
}

export default function MarkdownViewer({ content }: MarkdownViewerProps) {
  if (!content) return null;

  // Split content by lines
  const lines = content.split("\n");
  const renderedElements: React.ReactNode[] = [];
  
  let keyCount = 0;
  let inList = false;
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      renderedElements.push(
        <ul key={`list-${keyCount++}`} className="list-disc pl-6 mb-6 space-y-2.5 text-slate-700">
          {listItems.map((item, idx) => (
            <li key={`li-${idx}`} className="leading-relaxed">
              {parseInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const parseInlineMarkdown = (text: string): React.ReactNode[] => {
    // Basic inline parser to replace **bold** and `code` with appropriate tags
    const parts: React.ReactNode[] = [];
    let currentText = text;
    let idx = 0;

    while (currentText.length > 0) {
      // Find **bold**
      const boldMatch = currentText.match(/\*\*(.*?)\*\*/);
      // Find `code`
      const codeMatch = currentText.match(/`(.*?)`/);

      const boldIndex = boldMatch && boldMatch.index !== undefined ? boldMatch.index : -1;
      const codeIndex = codeMatch && codeMatch.index !== undefined ? codeMatch.index : -1;

      if (boldIndex === -1 && codeIndex === -1) {
        parts.push(<span key={idx++}>{currentText}</span>);
        break;
      }

      if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
        // Handle bold first
        if (boldIndex > 0) {
          parts.push(<span key={idx++}>{currentText.substring(0, boldIndex)}</span>);
        }
        parts.push(
          <strong key={idx++} className="font-semibold text-slate-900 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">
            {boldMatch![1]}
          </strong>
        );
        currentText = currentText.substring(boldIndex + boldMatch![0].length);
      } else {
        // Handle code first
        if (codeIndex > 0) {
          parts.push(<span key={idx++}>{currentText.substring(0, codeIndex)}</span>);
        }
        parts.push(
          <code key={idx++} className="px-1.5 py-0.5 font-mono text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 rounded">
            {codeMatch![1]}
          </code>
        );
        currentText = currentText.substring(codeIndex + codeMatch![0].length);
      }
    }

    return parts;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      if (inList) {
        flushList();
      }
      continue;
    }

    // Checking headings
    if (line.startsWith("## ")) {
      flushList();
      const text = line.replace("## ", "");
      renderedElements.push(
        <h2 key={`h2-${keyCount++}`} className="text-xl font-semibold text-slate-900 mt-8 mb-4 pb-2 border-b border-indigo-100 flex items-center gap-2">
          {text}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      flushList();
      const text = line.replace("# ", "");
      renderedElements.push(
        <h1 key={`h1-${keyCount++}`} className="text-2xl font-bold text-indigo-950 mt-10 mb-6 flex items-center gap-2">
          {text}
        </h1>
      );
    } else if (line.startsWith("### ")) {
      flushList();
      const text = line.replace("### ", "");
      renderedElements.push(
        <h3 key={`h3-${keyCount++}`} className="text-base font-medium text-indigo-900 mt-6 mb-3 uppercase tracking-wider">
          {text}
        </h3>
      );
    }
    // Checking bullet lists
    else if (line.startsWith("* ") || line.startsWith("- ")) {
      inList = true;
      const text = line.substring(2);
      listItems.push(text);
    }
    // Checking horizontal rule
    else if (line === "---") {
      flushList();
      renderedElements.push(
        <hr key={`hr-${keyCount++}`} className="my-8 border-t-2 border-slate-200 border-dashed" />
      );
    }
    // Normal paragraph text
    else {
      flushList();
      // Handle beautiful warnings or borderline quotes
      const isBorderlineWarning = line.toLowerCase().includes("pending strict verification") || line.toLowerCase().includes("may be eligible");
      if (isBorderlineWarning) {
        renderedElements.push(
          <div key={`p-${keyCount++}`} className="my-5 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg text-amber-900 text-sm leading-relaxed">
            {parseInlineMarkdown(line)}
          </div>
        );
      } else {
        renderedElements.push(
          <p key={`p-${keyCount++}`} className="text-slate-600 mb-4 leading-relaxed">
            {parseInlineMarkdown(line)}
          </p>
        );
      }
    }
  }

  // Flush remaining list items if any
  flushList();

  return (
    <div className="font-sans text-slate-800 tracking-normal">
      {renderedElements}
    </div>
  );
}
