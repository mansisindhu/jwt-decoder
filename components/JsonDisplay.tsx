'use client';

import React from 'react';

interface JsonDisplayProps {
  data: unknown;
}

export function JsonDisplay({ data }: JsonDisplayProps) {
  const formatJson = (obj: unknown): React.ReactNode[] => {
    const json = JSON.stringify(obj, null, 2);
    const nodes: React.ReactNode[] = [];
    
    const regex = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;
    
    let lastIndex = 0;
    let match;
    let key = 0;
    
    while ((match = regex.exec(json)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(<span key={key++} className="text-[#444]">{json.slice(lastIndex, match.index)}</span>);
      }
      
      const value = match[0];
      let className = 'text-[#f59e0b]'; // numbers - amber
      
      if (/^"/.test(value)) {
        if (/:$/.test(value)) {
          className = 'text-[#3b82f6]'; // keys - blue
        } else {
          className = 'text-[#a1a1a1]'; // strings - gray
        }
      } else if (/true|false/.test(value)) {
        className = 'text-[#a78bfa]'; // boolean - purple
      } else if (/null/.test(value)) {
        className = 'text-[#666]'; // null - dark gray
      }
      
      nodes.push(<span key={key++} className={className}>{value}</span>);
      lastIndex = match.index + value.length;
    }
    
    if (lastIndex < json.length) {
      nodes.push(<span key={key++} className="text-[#444]">{json.slice(lastIndex)}</span>);
    }
    
    return nodes;
  };

  return (
    <pre className="bg-[#111] rounded p-3 font-mono text-sm overflow-x-auto">
      {formatJson(data)}
    </pre>
  );
}
