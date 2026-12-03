import type { ComponentPropsWithoutRef } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

interface Props {
    source: string;
    className?: string;
}

// Raw HTML in the document is never rendered and unsafe URLs are stripped by react-markdown's defaults...
export default function MarkdownView({ source, className = '' }: Props) {
    return (
        <article className={`markdown-body px-8 py-6 ${className}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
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
