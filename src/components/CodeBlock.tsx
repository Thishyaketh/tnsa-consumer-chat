"use client";

import React, { useState, useMemo, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  message: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ message }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Memoize the cleaned message to prevent unnecessary re-renders
  const cleanedMessage = useMemo(() => {
    if (!message || typeof message !== 'string') {
      return '';
    }
    // Remove <think>...</think> blocks as they're handled separately
    return message.replace(/<think>[\s\S]*?<\/think>/, '').trim();
  }, [message]);

  if (!cleanedMessage) {
    return null;
  }

  const handleCopy = useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  }, []);

  // Custom components for ReactMarkdown with better performance
  const components = useMemo(() => ({
    // Code block with syntax highlighting
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : 'text';
      const code = String(children).replace(/\n$/, '');

      if (inline) {
        return (
          <code className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
            {children}
          </code>
        );
      }

      return (
        <div className="my-4 bg-gray-900 rounded-xl overflow-hidden border border-gray-700/50">
          <div className="flex justify-between items-center px-4 py-2 bg-gray-800/80 text-xs text-gray-300 border-b border-gray-700/50">
            <span className="font-mono font-medium font-['Space_Grotesk']">{language}</span>
            <button 
              onClick={() => handleCopy(code)}
              className="flex items-center gap-2 px-3 py-1 rounded-md hover:bg-gray-700 transition-all duration-200 text-gray-300 hover:text-white font-medium font-['Space_Grotesk']"
            >
              {copiedCode === code ? (
                <>
                  <Check className="w-3 h-3" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="p-4 overflow-x-auto max-h-96 overflow-y-auto">
            <SyntaxHighlighter
              style={oneDark}
              language={language}
              PreTag="div"
              customStyle={{
                margin: 0,
                background: 'transparent',
                fontSize: '14px',
                lineHeight: '1.5',
                maxHeight: 'none',
              }}
              showLineNumbers={code.split('\n').length > 10}
              wrapLines={true}
              wrapLongLines={true}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        </div>
      );
    },

    // Headers with better spacing
    h1: ({ children }: any) => (
      <h1 className="text-2xl font-bold text-white mb-4 mt-6 font-['Space_Grotesk'] scroll-mt-4">{children}</h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-xl font-bold text-white mb-3 mt-5 font-['Space_Grotesk'] scroll-mt-4">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-lg font-bold text-white mb-2 mt-4 font-['Space_Grotesk'] scroll-mt-4">{children}</h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="text-base font-bold text-white mb-2 mt-3 font-['Space_Grotesk'] scroll-mt-4">{children}</h4>
    ),

    // Paragraphs with better line breaks
    p: ({ children }: any) => (
      <p className="text-gray-200 leading-relaxed mb-3 font-['Space_Grotesk'] whitespace-pre-wrap">{children}</p>
    ),

    // Lists with better spacing
    ul: ({ children }: any) => (
      <ul className="list-disc list-inside text-gray-200 mb-3 space-y-1 font-['Space_Grotesk']">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="list-decimal list-inside text-gray-200 mb-3 space-y-1 font-['Space_Grotesk']">{children}</ol>
    ),
    li: ({ children }: any) => (
      <li className="text-gray-200 font-['Space_Grotesk']">{children}</li>
    ),

    // Blockquotes with better styling
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-gray-600 pl-4 py-2 my-4 bg-gray-800/30 rounded-r-lg">
        <div className="text-gray-300 italic font-['Space_Grotesk']">{children}</div>
      </blockquote>
    ),

    // Tables with better overflow handling
    table: ({ children }: any) => (
      <div className="overflow-x-auto my-4 border border-gray-700 rounded-lg">
        <table className="min-w-full border-collapse">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-gray-800">{children}</thead>
    ),
    tbody: ({ children }: any) => (
      <tbody className="bg-gray-900">{children}</tbody>
    ),
    tr: ({ children }: any) => (
      <tr className="border-b border-gray-700">{children}</tr>
    ),
    th: ({ children }: any) => (
      <th className="px-4 py-2 text-left text-white font-semibold font-['Space_Grotesk'] whitespace-nowrap">{children}</th>
    ),
    td: ({ children }: any) => (
      <td className="px-4 py-2 text-gray-200 font-['Space_Grotesk']">{children}</td>
    ),

    // Links with better styling
    a: ({ href, children }: any) => (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-gray-300 hover:text-gray-200 underline font-['Space_Grotesk'] break-all"
      >
        {children}
      </a>
    ),

    // Strong text
    strong: ({ children }: any) => (
      <strong className="text-white font-semibold font-['Space_Grotesk']">{children}</strong>
    ),

    // Emphasis
    em: ({ children }: any) => (
      <em className="text-gray-300 italic font-['Space_Grotesk']">{children}</em>
    ),

    // Horizontal rule
    hr: () => (
      <hr className="border-gray-700 my-6" />
    ),

    // Pre blocks for better code handling
    pre: ({ children }: any) => (
      <pre className="bg-gray-900 rounded-lg p-4 overflow-x-auto my-4 border border-gray-700/50">
        {children}
      </pre>
    ),
  }), [handleCopy, copiedCode]);

  return (
    <div className="text-gray-200 leading-relaxed font-['Space_Grotesk']">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
        className="prose prose-invert prose-sm max-w-none"
      >
        {cleanedMessage}
      </ReactMarkdown>
    </div>
  );
};

export default CodeBlock;