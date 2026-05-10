import type { HealthStatus } from '../types';

interface EnvErrorProps {
  health: HealthStatus;
}

export function EnvError({ health }: EnvErrorProps) {
  return (
    <div className="min-h-dvh bg-bg-primary text-text-primary flex flex-col items-center justify-start px-4 py-12">
      <div className="w-full max-w-2xl flex flex-col gap-8">
        {/* Warning icon */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-2xl">
            ⚠
          </div>
          <h1 className="text-3xl font-bold text-text-primary">Configuration Required</h1>
          <p className="text-text-secondary max-w-md">
            ES Picture needs environment variables to be set before it can run. Copy the example
            file and fill in the required values.
          </p>
        </div>

        {/* Terminal-style copy command */}
        <div className="rounded-xl bg-black border border-border overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-white/5">
            <span className="w-3 h-3 rounded-full bg-red-500" />
            <span className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-2 text-xs text-text-muted">Terminal</span>
          </div>
          <div className="px-5 py-4 font-mono text-sm text-green-400 select-all">
            cp .env.example .env
          </div>
        </div>

        {/* Error list */}
        {health.errors.length > 0 && (
          <div className="rounded-xl bg-danger/10 border border-danger/30 p-4 flex flex-col gap-2">
            <p className="text-sm font-semibold text-danger">Errors</p>
            <ul className="flex flex-col gap-1">
              {health.errors.map((err, i) => (
                <li key={i} className="text-sm text-danger/90 flex items-start gap-2">
                  <span className="mt-0.5 flex-shrink-0">•</span>
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Variable table */}
        {health.vars && health.vars.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wide">
              Environment Variables
            </h2>
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-bg-secondary border-b border-border">
                    <th className="px-4 py-3 text-left text-text-muted font-medium w-4" />
                    <th className="px-4 py-3 text-left text-text-muted font-medium">Variable</th>
                    <th className="px-4 py-3 text-left text-text-muted font-medium hidden sm:table-cell">
                      Description
                    </th>
                    <th className="px-4 py-3 text-left text-text-muted font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {health.vars.map((v) => {
                    const dotColor = v.set
                      ? 'bg-success'
                      : v.required
                        ? 'bg-danger'
                        : 'bg-text-muted/40';

                    return (
                      <tr key={v.name} className="bg-bg-card hover:bg-bg-hover transition-colors">
                        <td className="px-4 py-3">
                          <span className={`inline-block w-2.5 h-2.5 rounded-full ${dotColor}`} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-text-primary">{v.name}</span>
                            <span
                              className={`text-xs font-medium px-1.5 py-0.5 rounded w-fit ${
                                v.required
                                  ? 'bg-danger/15 text-danger'
                                  : 'bg-text-muted/10 text-text-muted'
                              }`}
                            >
                              {v.required ? 'REQUIRED' : 'OPTIONAL'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-text-secondary hidden sm:table-cell">
                          <div>
                            <span>{v.description}</span>
                            {v.default && (
                              <span className="block text-xs text-text-muted mt-0.5">
                                Default: <code className="font-mono">{v.default}</code>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-semibold ${
                              v.set ? 'text-success' : 'text-danger'
                            }`}
                          >
                            {v.set ? 'Set' : 'Missing'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reload hint */}
        <p className="text-center text-text-muted text-sm">
          After updating your <code className="font-mono text-text-secondary">.env</code> file,
          restart the server and reload this page.
        </p>
      </div>
    </div>
  );
}
