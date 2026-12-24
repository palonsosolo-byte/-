import React from 'react';

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={key++} className="font-mono text-[12px] px-1.5 py-0.5 rounded bg-surface-muted text-ink">
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function MiniMarkdown({ text }: { text: string }) {
  if (!text.trim()) {
    return <p className="text-xs text-ink-muted">Заметок пока нет.</p>;
  }
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm text-ink/90 leading-relaxed">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;
        if (line.startsWith('### ')) {
          return (
            <h5 key={i} className="font-semibold text-ink text-sm pt-1">
              {renderInline(line.slice(4))}
            </h5>
          );
        }
        if (line.startsWith('## ') || line.startsWith('# ')) {
          const sliceAt = line.startsWith('## ') ? 3 : 2;
          return (
            <h4 key={i} className="font-display font-semibold text-ink text-base pt-1">
              {renderInline(line.slice(sliceAt))}
            </h4>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-sage shrink-0" aria-hidden="true" />
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
