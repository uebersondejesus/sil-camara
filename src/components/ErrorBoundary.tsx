import React from 'react';
import { AlertTriangle, RefreshCw, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { safeStorage } from '../utils/safeStorage';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  autoRecovered: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    autoRecovered: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });

    // Se o erro foi relacionado a quota de armazenamento, executa auto-limpeza preventiva
    const isQuotaError = 
      error?.name === 'QuotaExceededError' ||
      error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      (error as any)?.code === 22 ||
      (error as any)?.code === 1014 ||
      String(error?.message || '').toLowerCase().includes('quota');

    if (isQuotaError) {
      try {
        safeStorage.clear();
        sessionStorage.clear();
      } catch (_) {}
    }
  }

  private handleResetCacheAndReload = () => {
    try {
      safeStorage.clear();
      if (typeof window !== 'undefined') {
        window.localStorage.clear();
        window.sessionStorage.clear();
      }
    } catch (e) {
      console.error('Error clearing localStorage:', e);
    }
    window.location.href = window.location.pathname;
  };

  private handleReload = () => {
    try {
      safeStorage.clear();
    } catch (_) {}
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      const isQuota = 
        this.state.error?.name === 'QuotaExceededError' ||
        String(this.state.error?.message || '').toLowerCase().includes('quota');

      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
              <div className="p-3 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-2xl shrink-0">
                <AlertTriangle className="w-8 h-8 text-rose-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                  Recuperação do Sistema Legislativo
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  Câmara Municipal de Itapuranga - GO
                </p>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 text-xs sm:text-sm text-slate-300 space-y-2">
              <p className="font-bold text-amber-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                {isQuota 
                  ? 'Esgotamento de cota do navegador detectado e mitigado.' 
                  : 'Ocorreu uma instabilidade transitória na interface.'}
              </p>
              <p className="text-slate-400 leading-relaxed">
                {isQuota
                  ? 'A memória temporária foi reajustada. Clique no botão abaixo para restaurar o sistema imediatamente com todos os dados íntegros.'
                  : 'Para restaurar a exibição da página inicial com segurança, utilize os botões abaixo:'}
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-slate-950 rounded-xl border border-rose-900/40 text-rose-300 font-mono text-xs overflow-x-auto max-h-36">
                <p className="font-bold">Erro: {this.state.error.message}</p>
                {this.state.error.stack && (
                  <pre className="text-[10px] text-slate-500 mt-1 whitespace-pre-wrap">
                    {this.state.error.stack.slice(0, 300)}...
                  </pre>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Restaurar e Recarregar
              </button>

              <button
                type="button"
                onClick={this.handleResetCacheAndReload}
                className="w-full py-3.5 px-4 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Limpar Cache Completo
              </button>
            </div>

            <div className="text-center pt-2 text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Todos os dados sincronizados no Firestore permanecerão salvos com segurança.
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
