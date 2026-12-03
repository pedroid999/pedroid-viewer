import type { ComponentPropsWithoutRef } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
    source: string;
    className?: string;
}

// Raw HTML in the document is never rendered and unsafe URLs are stripped by react-markdown's defaults...
export default function MarkdownView({ source, className = '' }: Props) {
    return (
        <article
            className={`reading prose prose-stone dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-semibold prose-h1:text-3xl prose-a:text-sky-700 dark:prose-a:text-sky-400 prose-pre:p-4 prose-pre:text-[0.85em] prose-table:text-sm prose-th:text-left prose-img:rounded-lg mx-auto max-w-[72ch] text-[1.0625rem] leading-relaxed ${className}`}
        >
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {source}
            </ReactMarkdown>
        </article>
    );
}

const components: Components = {
    a: Link,
};

function Link({ href = '', children, node: _node, ...props }: ComponentPropsWithoutRef<'a'> & { node?: unknown }) {
    if (href.startsWith('#')) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        );
    }

    if (/^(https?:|mailto:)/i.test(href)) {
        return (
            <a href={href} target="_blank" rel="noreferrer noopener" {...props}>
                {children}
            </a>
        );
    }

    // Relative links point at sibling files the browser has no access to, so they stay inert...
    return (
        <span className="underline decoration-dotted" title={href}>
            {children}
        </span>
    );
}
