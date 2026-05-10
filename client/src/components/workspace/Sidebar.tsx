import { useState } from 'react';
import { cn } from '../../lib/cn';
import type { Template, HistoryItem } from '../../types';
import { TemplateCard } from '../templates/TemplateCard';
import { IconButton } from '../ui/IconButton';

type SidebarTab = 'templates' | 'history';

interface SidebarProps {
  templates: Template[];
  history: HistoryItem[];
  onSelectTemplate?: (template: Template) => void;
  onSelectHistory?: (item: HistoryItem) => void;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SidebarContent({
  templates,
  history,
  onSelectTemplate,
  onSelectHistory,
  onClose,
}: Omit<SidebarProps, 'isOpen' | 'className'>) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('templates');

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
        <div className="flex gap-1 bg-bg-secondary rounded-lg p-1">
          {(['templates', 'history'] as SidebarTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                activeTab === tab
                  ? 'bg-accent text-white'
                  : 'text-text-muted hover:text-text-primary',
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {onClose && (
          <IconButton size="sm" onClick={onClose} aria-label="Close sidebar">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </IconButton>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'templates' && (
          <div className="flex flex-col gap-2">
            {templates.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-8">No templates yet.</p>
            ) : (
              templates.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  layout="list"
                  onClick={onSelectTemplate}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="flex flex-col gap-2">
            {history.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-8">No history yet.</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectHistory?.(item)}
                  className={cn(
                    'w-full flex items-start gap-3 p-3 rounded-lg text-left',
                    'bg-bg-card border border-border hover:border-accent/50 hover:bg-bg-hover',
                    'transition-all duration-150',
                  )}
                >
                  {/* Tiny thumbnail */}
                  <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-bg-tertiary">
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-text-muted">{formatTimestamp(item.createdAt)}</p>
                    <p className="text-sm text-text-secondary truncate mt-0.5">{item.prompt}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  templates,
  history,
  onSelectTemplate,
  onSelectHistory,
  isOpen = true,
  onClose,
  className,
}: SidebarProps) {
  return (
    <>
      {/* Desktop: persistent sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col w-80 flex-shrink-0 bg-bg-secondary border-r border-border h-full',
          className,
        )}
      >
        <SidebarContent
          templates={templates}
          history={history}
          onSelectTemplate={onSelectTemplate}
          onSelectHistory={onSelectHistory}
        />
      </aside>

      {/* Mobile: overlay */}
      <div className="lg:hidden">
        {/* Backdrop */}
        {isOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
        )}

        {/* Panel */}
        <aside
          className={cn(
            'fixed top-0 left-0 z-50 h-full w-80 bg-bg-secondary border-r border-border',
            'transition-transform duration-300',
            isOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <SidebarContent
            templates={templates}
            history={history}
            onSelectTemplate={onSelectTemplate}
            onSelectHistory={onSelectHistory}
            onClose={onClose}
          />
        </aside>
      </div>
    </>
  );
}
