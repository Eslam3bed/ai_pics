import { useEffect, useState } from 'react';
import type { Template, HistoryItem, GenerateResult } from '../types';
import * as api from '../lib/api';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';
import { Sidebar } from '../components/workspace/Sidebar';
import { PromptEditor } from '../components/workspace/PromptEditor';
import { ResultCard } from '../components/workspace/ResultCard';
import { ImageGrid } from '../components/images/ImageGrid';

interface WorkspaceProps {
  templates: Template[];
  onNewFromTemplate: () => void;
}

export function Workspace({ templates, onNewFromTemplate }: WorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [generating, setGenerating] = useState(false);

  // Fetch history on mount
  useEffect(() => {
    api.get<HistoryItem[]>('/api/history')
      .then(setHistory)
      .catch(() => {
        // history not critical — silently ignore
      });
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    try {
      const result = await api.post<GenerateResult>('/api/generate', { prompt });
      setHistory((prev) => [result, ...prev]);
      setPrompt('');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = (result: GenerateResult) => {
    const a = document.createElement('a');
    a.href = result.imageUrl;
    a.download = `es-picture-${result.id}.jpg`;
    a.click();
  };

  const handleSave = (_result: GenerateResult) => {
    // already in history — no extra action needed in this context
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-bg-primary">
      {/* Sidebar */}
      <Sidebar
        templates={templates}
        history={history}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectTemplate={(t) => {
          setPrompt(t.prompt);
          setSidebarOpen(false);
        }}
        onSelectHistory={(item) => {
          setPrompt(item.prompt);
          setSidebarOpen(false);
        }}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border flex-shrink-0">
          {/* Mobile hamburger */}
          <IconButton
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </IconButton>

          <h1 className="flex-1 text-lg font-semibold text-text-primary">Create Image</h1>

          <Button variant="accent" size="sm" onClick={onNewFromTemplate}>
            New from Template
          </Button>
        </header>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
          {/* Prompt editor */}
          <PromptEditor
            value={prompt}
            onChange={setPrompt}
            onGenerate={handleGenerate}
            onAttach={() => {
              // attach not implemented in workspace — no-op
            }}
            loading={generating}
          />

          {/* Results */}
          {history.length > 0 ? (
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-medium text-text-muted uppercase tracking-wide">
                History
              </h2>
              <ImageGrid>
                {history.map((item) => (
                  <ResultCard
                    key={item.id}
                    result={item}
                    onDownload={handleDownload}
                    onSave={handleSave}
                  />
                ))}
              </ImageGrid>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-bg-card border border-border flex items-center justify-center">
                <svg className="w-7 h-7 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              </div>
              <div>
                <p className="text-text-primary font-medium">No images yet</p>
                <p className="text-text-muted text-sm mt-1">
                  Write a prompt above or start from a template.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={onNewFromTemplate}>
                Browse Templates
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
