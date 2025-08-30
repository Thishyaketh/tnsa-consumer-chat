"use client";

import React, { useState, useMemo, useCallback, useDeferredValue } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { duotoneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Maximize2, Download as DownloadIcon, X as CloseIcon, Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  message: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ message }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [codeLightbox, setCodeLightbox] = useState<string | null>(null);

  // Memoize the cleaned message to prevent unnecessary re-renders
  const cleanedMessage = useMemo(() => {
    if (!message || typeof message !== 'string') {
      return '';
    }
    // Remove <think>...</think> blocks as they're handled separately
    return message.replace(/<think>[\s\S]*?<\/think>/, '').trim();
  }, [message]);

  // Defer streaming updates slightly to reduce flicker while tokens arrive
  const deferredMessage = useDeferredValue(cleanedMessage);

  // Avoid early returns before hooks usage is complete in parent trees
  const shouldRender = deferredMessage.length > 0;

  // Detect if fenced code blocks are incomplete (unbalanced fences)
  const hasBalancedFences = useMemo(() => {
    const fenceMatches = deferredMessage.match(/```/g) || [];
    return fenceMatches.length % 2 === 0;
  }, [deferredMessage]);

  const handleCopy = useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  }, []);

  const handleDownloadImage = useCallback(async (src: string) => {
    try {
      const response = await fetch(src, { mode: 'cors' });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = src.split('/').pop() || 'image.png';
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      window.open(src, '_blank', 'noopener,noreferrer');
    }
  }, []);

  // Custom components for ReactMarkdown with better performance
  const components = useMemo(() => ({
    // Code block with syntax highlighting
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : 'text';
      const code = String(children).replace(/\n$/, '');

      // Treat as inline when explicitly inline or if it's a single backticked span without language
      if (inline || (!/\n/.test(code) && !match)) {
        return (
          <code className="bg-[var(--surface-hover)] text-[var(--text-primary)] px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
            {children}
          </code>
        );
      }

      // Minimal rendering: no header/container, only the highlighted code
      const downloadAs = (lang: string) => {
        const map: Record<string, string> = {
          js: 'js', javascript: 'js', ts: 'ts', tsx: 'tsx', jsx: 'jsx',
          py: 'py', python: 'py', sh: 'sh', bash: 'sh', json: 'json',
          go: 'go', rust: 'rs', rs: 'rs', java: 'java', c: 'c', cpp: 'cpp',
          html: 'html', css: 'css', md: 'md', yaml: 'yml', yml: 'yml'
        }
        return map[lang?.toLowerCase()] || 'txt'
      }

      const handleDownloadCode = async () => {
        try {
          const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `snippet.${downloadAs(language)}`
          document.body.appendChild(a)
          a.click()
          a.remove()
          URL.revokeObjectURL(url)
        } catch (e) {
          // noop
        }
      }

      return (
        <div className="relative group my-2">
          <SyntaxHighlighter
            style={duotoneLight}
            language={language}
            PreTag="div"
            customStyle={{
              margin: 0,
              background: 'transparent',
              fontSize: '14px',
              lineHeight: '1.7',
              maxHeight: 'none',
              padding: 0,
              borderRadius: 0,
              border: 'none'
            }}
            showLineNumbers={code.split('\n').length > 10}
            wrapLines={true}
            wrapLongLines={true}
          >
            {code}
          </SyntaxHighlighter>

          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              title={copiedCode === code ? 'Copied' : 'Copy'}
              onClick={() => handleCopy(code)}
              className="bg-[var(--text-primary)]/70 hover:bg-[var(--text-primary)] text-[var(--background)] rounded-full p-2"
            >
              {copiedCode === code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              type="button"
              title="Download"
              onClick={handleDownloadCode}
              className="bg-[var(--text-primary)]/70 hover:bg-[var(--text-primary)] text-[var(--background)] rounded-full p-2"
            >
              <DownloadIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Maximize"
              onClick={() => setCodeLightbox(code)}
              className="bg-[var(--text-primary)]/70 hover:bg-[var(--text-primary)] text-[var(--background)] rounded-full p-2"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    },

    // Headers with better spacing
    h1: ({ children }: any) => (
      <h1 className="text-2xl font-bold text-gray-900 mb-4 mt-6 font-['Space_Grotesk'] scroll-mt-4">{children}</h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-xl font-bold text-gray-900 mb-3 mt-5 font-['Space_Grotesk'] scroll-mt-4">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-lg font-bold text-gray-900 mb-2 mt-4 font-['Space_Grotesk'] scroll-mt-4">{children}</h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="text-base font-bold text-gray-900 mb-2 mt-3 font-['Space_Grotesk'] scroll-mt-4">{children}</h4>
    ),

    // Paragraphs with better line breaks
    p: ({ children }: any) => (
      <p className="text-gray-800 leading-relaxed mb-3 font-['Space_Grotesk'] whitespace-pre-wrap">{children}</p>
    ),

    // Lists with better spacing
    ul: ({ children }: any) => (
      <ul className="list-disc list-inside text-gray-800 mb-3 space-y-1 font-['Space_Grotesk']">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="list-decimal list-inside text-gray-800 mb-3 space-y-1 font-['Space_Grotesk']">{children}</ol>
    ),
    li: ({ children }: any) => (
      <li className="text-gray-800 font-['Space_Grotesk']">{children}</li>
    ),

    // Blockquotes with better styling
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-gray-300 pl-4 py-2 my-4 bg-gray-50 rounded-r-lg">
        <div className="text-gray-700 italic font-['Space_Grotesk']">{children}</div>
      </blockquote>
    ),

    // Tables with better overflow handling
    table: ({ children }: any) => (
      <div className="overflow-x-auto my-4 bg-gray-50 rounded-lg">
        <table className="min-w-full border-collapse">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-gray-50">{children}</thead>
    ),
    tbody: ({ children }: any) => (
      <tbody className="bg-white">{children}</tbody>
    ),
    tr: ({ children }: any) => (
      <tr className="border-b border-gray-200">{children}</tr>
    ),
    th: ({ children }: any) => (
      <th className="px-4 py-2 text-left text-gray-900 font-semibold font-['Space_Grotesk'] whitespace-nowrap">{children}</th>
    ),
    td: ({ children }: any) => (
      <td className="px-4 py-2 text-gray-800 font-['Space_Grotesk']">{children}</td>
    ),

    // Links with better styling
    a: ({ href, children }: any) => (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-700 underline font-['Space_Grotesk'] break-all"
      >
        {children}
      </a>
    ),

    // Images with overlay controls (maximize + download)
    img: ({ src, alt }: any) => (
      <div className="relative inline-block my-2 group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt || 'image'}
          style={{ maxWidth: '640px', width: '100%', height: 'auto', borderRadius: 12, display: 'block' }}
        />
        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            title="Maximize"
            onClick={() => setLightboxSrc(src)}
            className="bg-black/70 hover:bg-black text-white rounded-full p-2"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Download"
            onClick={() => handleDownloadImage(src)}
            className="bg-black/70 hover:bg-black text-white rounded-full p-2"
          >
            <DownloadIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    ),

    // Strong text
    strong: ({ children }: any) => (
      <strong className="text-gray-900 font-semibold font-['Space_Grotesk']">{children}</strong>
    ),

    // Emphasis
    em: ({ children }: any) => (
      <em className="text-gray-700 italic font-['Space_Grotesk']">{children}</em>
    ),

    // Horizontal rule
    hr: () => (
      <hr className="border-gray-200 my-6" />
    ),

    // Pre blocks for better code handling
    pre: ({ children }: any) => (
      <pre className="p-0 my-2 bg-transparent overflow-x-auto">
        {children}
      </pre>
    ),
  }), [handleCopy, copiedCode]);

  return (
    shouldRender ? (
      <div className="text-gray-800 leading-relaxed font-['Space_Grotesk']">
        {hasBalancedFences ? (
           <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={components}
             className="prose prose-sm max-w-none"
          >
            {deferredMessage}
          </ReactMarkdown>
        ) : (
          <pre className="bg-gray-50 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap break-words text-sm">
            {deferredMessage}
          </pre>
        )}

        {lightboxSrc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={() => setLightboxSrc(null)} />
            <div className="relative z-50 max-w-[90vw] max-h-[90vh]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lightboxSrc} alt="image" className="max-w-[90vw] max-h-[90vh] rounded-xl" />
              <div className="absolute top-2 right-2 flex gap-2">
                <button
                  type="button"
                  className="bg-black/80 hover:bg-black text-white rounded-full p-2"
                  title="Download"
                  onClick={() => handleDownloadImage(lightboxSrc)}
                >
                  <DownloadIcon className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  className="bg-black/80 hover:bg-black text-white rounded-full p-2"
                  title="Close"
                  onClick={() => setLightboxSrc(null)}
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {codeLightbox && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={() => setCodeLightbox(null)} />
            <div className="relative z-50 w-[90vw] max-w-5xl max-h-[90vh] bg-white rounded-xl shadow-xl overflow-hidden">
              <div className="p-4 overflow-auto" style={{ maxHeight: '80vh' }}>
                <SyntaxHighlighter
                  style={duotoneLight}
                  language="text"
                  PreTag="div"
                  customStyle={{ margin: 0, background: 'transparent' }}
                  wrapLongLines
                >
                  {codeLightbox}
                </SyntaxHighlighter>
              </div>
              <button
                type="button"
                className="absolute top-3 right-3 bg-black/80 hover:bg-black text-white rounded-full p-2"
                title="Close"
                onClick={() => setCodeLightbox(null)}
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    ) : null
  );
};

export default CodeBlock;