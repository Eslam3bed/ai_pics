import { useState } from 'react';
import type { Template, GenerateResult } from '../types';
import * as api from '../lib/api';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';
import { StepIndicator } from '../components/ui/StepIndicator';
import { DropZone } from '../components/ui/DropZone';
import { Spinner } from '../components/ui/Spinner';
import { TemplateGallery } from '../components/templates/TemplateGallery';
import { SuggestionPicker } from '../components/templates/SuggestionPicker';
import { ProgressiveImage } from '../components/images/ProgressiveImage';

type WizardStep = 'gallery' | 'upload' | 'suggest' | 'result';

interface OnboardingWizardProps {
  templates: Template[];
  onComplete: (result: GenerateResult) => void;
  onGoToWorkspace: () => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip data URL prefix, return raw base64
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function OnboardingWizard({ templates, onComplete, onGoToWorkspace }: OnboardingWizardProps) {
  const [step, setStep] = useState<WizardStep>('gallery');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('Starting...');
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [blurLevel, setBlurLevel] = useState(24);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // ── Gallery step ──────────────────────────────────────────────────────────
  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setPrompt(template.prompt);
    setStep('upload');
  };

  // ── Upload step ───────────────────────────────────────────────────────────
  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setUploadedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleContinueToSuggest = () => {
    setStep('suggest');
  };

  // ── Suggest step ──────────────────────────────────────────────────────────
  const handleSuggestionsChange = (selected: string[]) => {
    const base = selectedTemplate?.prompt ?? '';
    if (selected.length === 0) {
      setPrompt(base);
    } else {
      setPrompt(`${base}\n\nAdditional customizations: ${selected.join(', ')}`);
    }
  };

  // ── Generate ──────────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!uploadedFile || !selectedTemplate) return;

    setStep('result');
    setGenerating(true);
    setGenerateError(null);
    setProgress(12);
    setProgressLabel('Analyzing your photo...');
    setBlurLevel(24);
    setResult(null);

    const t1 = setTimeout(() => {
      setProgress(30);
      setProgressLabel('Applying template style...');
      setBlurLevel(18);
    }, 1200);

    const t2 = setTimeout(() => {
      setProgress(55);
      setProgressLabel('Generating image...');
      setBlurLevel(12);
    }, 2800);

    try {
      const referenceImage = await fileToBase64(uploadedFile);
      const generated = await api.post<GenerateResult>('/api/generate', {
        prompt,
        referenceImage,
        templateId: selectedTemplate.id,
      });

      clearTimeout(t1);
      clearTimeout(t2);

      setProgress(100);
      setBlurLevel(0);
      setProgressLabel('Your image is ready!');
      setResult(generated);
      setGenerating(false);
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      const message = err instanceof Error ? err.message : 'Generation failed';
      setProgressLabel(`Error: ${message}`);
      setGenerateError(message);
      setGenerating(false);
    }
  };

  const handleRetry = () => {
    setStep('suggest');
    setGenerateError(null);
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.imageUrl;
    a.download = `es-picture-${result.id}.jpg`;
    a.click();
  };

  const handleSave = () => {
    onComplete(result!);
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (step === 'gallery') {
    return (
      <div className="min-h-dvh bg-bg-primary flex flex-col">
        {/* Hero header */}
        <div className="flex flex-col items-center pt-12 pb-8 px-4 text-center">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-accent-glow">
              EP
            </div>
            <span className="text-xl font-semibold text-text-primary">ES Picture</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent mb-3">
            Choose Your Style
          </h1>
          <p className="text-text-secondary text-lg max-w-md">
            Pick a template to get started. Each style transforms your photo into something unique.
          </p>
        </div>

        {/* Gallery */}
        <div className="flex-1 px-4 pb-12 max-w-5xl mx-auto w-full">
          <TemplateGallery templates={templates} onSelect={handleSelectTemplate} />
        </div>
      </div>
    );
  }

  if (step === 'upload') {
    return (
      <div className="min-h-dvh bg-bg-primary flex flex-col">
        <div className="flex flex-col max-w-lg mx-auto w-full px-4 py-6 gap-6">
          {/* Back */}
          <div className="flex items-center gap-3">
            <IconButton onClick={() => setStep('gallery')} aria-label="Go back">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </IconButton>
            <StepIndicator steps={4} current={1} />
          </div>

          {/* Selected template banner */}
          {selectedTemplate && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-card border border-border">
              {selectedTemplate.thumbnail ? (
                <img
                  src={selectedTemplate.thumbnail}
                  alt={selectedTemplate.name}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-bg-tertiary flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary text-sm">{selectedTemplate.name}</p>
                <p className="text-text-muted text-xs">{selectedTemplate.ratio}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep('gallery')}
                className="text-xs text-accent hover:underline flex-shrink-0"
              >
                Change
              </button>
            </div>
          )}

          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Upload Your Photo</h1>
            <p className="text-text-secondary text-sm mt-1">This will be used as a reference for the AI.</p>
          </div>

          {/* Drop zone or preview */}
          {!previewUrl ? (
            <DropZone
              onFiles={handleFiles}
              accept={['image/png', 'image/jpeg', 'image/webp']}
              maxSize={20 * 1024 * 1024}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="relative rounded-xl overflow-hidden bg-bg-tertiary border border-border">
                <img src={previewUrl} alt="Preview" className="w-full object-contain max-h-72" />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setUploadedFile(null);
                    setPreviewUrl(null);
                  }}
                >
                  Change Photo
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  className="flex-1"
                  onClick={handleContinueToSuggest}
                >
                  Continue
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === 'suggest') {
    return (
      <div className="min-h-dvh bg-bg-primary flex flex-col">
        <div className="flex flex-col max-w-lg mx-auto w-full px-4 py-6 gap-6">
          {/* Back */}
          <div className="flex items-center gap-3">
            <IconButton onClick={() => setStep('upload')} aria-label="Go back">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </IconButton>
            <StepIndicator steps={4} current={2} />
          </div>

          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Customize Your Image</h1>
            <p className="text-text-secondary text-sm mt-1">Select optional enhancements to apply.</p>
          </div>

          {/* Suggestions */}
          {selectedTemplate && selectedTemplate.suggestions.length > 0 && (
            <SuggestionPicker
              suggestions={selectedTemplate.suggestions}
              onSelectionChange={handleSuggestionsChange}
            />
          )}

          {/* Prompt preview */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-text-muted uppercase tracking-wide">
              Prompt Preview
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              className="w-full bg-bg-card border border-border rounded-xl p-3 text-sm font-mono text-text-secondary resize-none focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setStep('upload')}>
              Back
            </Button>
            <Button
              variant="accent"
              className="flex-1"
              onClick={handleGenerate}
              disabled={!prompt.trim()}
            >
              Generate Image
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // step === 'result'
  return (
    <div className="min-h-dvh bg-bg-primary flex flex-col">
      <div className="flex flex-col max-w-lg mx-auto w-full px-4 py-6 gap-6">
        {/* Back (only shown when not generating) */}
        <div className="flex items-center gap-3">
          {!generating && (
            <IconButton onClick={handleRetry} aria-label="Go back">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </IconButton>
          )}
          <StepIndicator steps={4} current={3} />
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-text-primary">{progressLabel}</h1>

        {/* Image wrapper — 9:16 aspect ratio */}
        <div
          className="relative w-full rounded-2xl overflow-hidden bg-bg-tertiary border border-border"
          style={{ aspectRatio: '9 / 16' }}
        >
          {/* Result image — progressive loading when done, blurred placeholder during generation */}
          {result && !generating ? (
            <ProgressiveImage
              src={result.imageUrl}
              alt="Generated"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : result && generating ? (
            <img
              src={result.imageUrl}
              alt="Generating"
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
              style={{ filter: `blur(${blurLevel}px)`, transform: blurLevel > 0 ? 'scale(1.1)' : 'scale(1)' }}
            />
          ) : null}

          {/* Shimmer overlay while generating */}
          {generating && (
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-[shimmer_1.5s_infinite]" />
            </div>
          )}

          {/* Progress bar */}
          {generating && (
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
              <div className="flex items-center gap-3 mb-2">
                <Spinner size="sm" />
                <span className="text-sm text-white/90">{progressLabel}</span>
                <span className="ml-auto text-sm font-mono text-white/70">{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-accent-hover rounded-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Placeholder while generating (no result yet) */}
          {generating && !result && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                  <Spinner />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action buttons after generation */}
        {!generating && result && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={handleRetry}>
                Regenerate
              </Button>
              <Button variant="ghost" className="flex-1" onClick={handleDownload}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download
              </Button>
              <Button variant="accent" className="flex-1" onClick={handleSave}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                </svg>
                Save
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="text-text-muted" onClick={onGoToWorkspace}>
              Go to Workspace
            </Button>
          </div>
        )}

        {/* Error + retry */}
        {!generating && generateError && !result && (
          <div className="flex flex-col gap-3">
            <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm">
              {generateError}
            </div>
            <Button variant="accent" onClick={handleRetry}>
              Try Again
            </Button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
