import { useEffect, useState } from 'react';
import type { HealthStatus, Template, GenerateResult } from './types';
import * as api from './lib/api';
import { useToast } from './hooks/useToast';
import { Toast } from './components/ui/Toast';
import { SuccessModal } from './components/modals/SuccessModal';
import { OnboardingWizard } from './pages/OnboardingWizard';
import { Workspace } from './pages/Workspace';
import { EnvError } from './pages/EnvError';

type AppView = 'loading' | 'env-error' | 'onboarding' | 'workspace';

const FALLBACK_HEALTH: HealthStatus = {
  status: 'misconfigured',
  errors: ['Cannot reach the server. Make sure the server is running.'],
  envFile: '.env',
  vars: [],
};

export default function App() {
  const [view, setView] = useState<AppView>('loading');
  const [health, setHealth] = useState<HealthStatus>(FALLBACK_HEALTH);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [successModal, setSuccessModal] = useState<{ open: boolean; type: 'saved' | 'downloaded' }>({
    open: false,
    type: 'saved',
  });

  const { toast, show: showToast, dismiss: dismissToast } = useToast();

  useEffect(() => {
    async function init() {
      try {
        const h = await api.get<HealthStatus>('/api/health');
        setHealth(h);

        if (h.status !== 'ok') {
          setView('env-error');
          return;
        }

        try {
          const t = await api.get<Template[]>('/api/templates');
          setTemplates(t);
        } catch {
          // templates not critical — continue without them
        }

        setView('onboarding');
      } catch {
        // Network error — cannot reach server
        setHealth(FALLBACK_HEALTH);
        setView('env-error');
      }
    }

    init();
  }, []);

  const handleComplete = (_result: GenerateResult) => {
    // Don't show modal automatically — let the user preview the image first
    // Modal is triggered explicitly by Save/Download buttons in the wizard
    showToast('Image generated successfully!', 'success');
  };

  const handleGoToWorkspace = () => {
    setView('workspace');
  };

  const handleGenerateAnother = () => {
    setView('onboarding');
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (view === 'loading') {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-bg-primary">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-accent-glow animate-pulse">
          EP
        </div>
        <p className="text-text-secondary text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <>
      {/* ── Views ──────────────────────────────────────────────────────────── */}
      {view === 'env-error' && <EnvError health={health} />}

      {view === 'onboarding' && (
        <OnboardingWizard
          templates={templates}
          onComplete={handleComplete}
          onGoToWorkspace={handleGoToWorkspace}
        />
      )}

      {view === 'workspace' && (
        <Workspace
          templates={templates}
          onNewFromTemplate={handleGenerateAnother}
        />
      )}

      {/* ── Global overlays ────────────────────────────────────────────────── */}
      <SuccessModal
        isOpen={successModal.open}
        onClose={() => setSuccessModal((s) => ({ ...s, open: false }))}
        action={successModal.type}
        onGenerateAnother={() => {
          setSuccessModal((s) => ({ ...s, open: false }));
          handleGenerateAnother();
        }}
        onGoToWorkspace={() => {
          setSuccessModal((s) => ({ ...s, open: false }));
          handleGoToWorkspace();
        }}
      />

      <Toast message={toast.message} type={toast.type} visible={toast.visible} />
    </>
  );
}
