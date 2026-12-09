import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  Check, 
  RotateCcw, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  FileCheck2,
  FileText,
  Monitor,
  Layout,
  Info
} from 'lucide-react';
import { useSystemLogo, DEFAULT_LOGO_URL } from '../utils/systemLogo';

interface SystemLogoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemLogoModal: React.FC<SystemLogoModalProps> = ({
  isOpen,
  onClose
}) => {
  const { logoUrl, isCustom, updateLogo, resetLogo } = useSystemLogo();

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    sizeKb: number;
    width: number;
    height: number;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleProcessFile = (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validação de tipo: deve ser PNG
    if (!file.type.includes('png') && !file.name.toLowerCase().endsWith('.png')) {
      setErrorMessage('Por favor, selecione exclusivamente um arquivo de imagem no formato PNG (.png).');
      return;
    }

    // Validação de tamanho: máximo 5MB
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('O arquivo excede o limite máximo permitido de 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;

      // Calcular dimensões da imagem
      const img = new Image();
      img.onload = () => {
        setFileInfo({
          name: file.name,
          sizeKb: Math.round(file.size / 1024),
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
        setPreviewDataUrl(dataUrl);
      };
      img.onerror = () => {
        setErrorMessage('Não foi possível decodificar o arquivo de imagem PNG.');
      };
      img.src = dataUrl;
    };
    reader.onerror = () => {
      setErrorMessage('Erro ao ler o arquivo selecionado.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleProcessFile(files[0]);
    }
  };

  const handleSave = async () => {
    if (!previewDataUrl) return;

    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await updateLogo(previewDataUrl);
      setSuccessMessage('Logotipo salvo e aplicado com sucesso no topo do sistema e nas páginas de PDF!');
      setPreviewDataUrl(null);
      setFileInfo(null);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Ocorreu um erro ao salvar o logotipo.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Deseja realmente restaurar o brasão padrão oficial da Câmara Municipal?')) {
      return;
    }

    setIsResetting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await resetLogo();
      setPreviewDataUrl(null);
      setFileInfo(null);
      setSuccessMessage('Brasão padrão restaurado com sucesso!');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Ocorreu um erro ao restaurar o logotipo.');
    } finally {
      setIsResetting(false);
    }
  };

  const activeDisplayLogo = previewDataUrl || logoUrl;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 sm:p-7 space-y-6 shadow-2xl text-slate-100 animate-in fade-in zoom-in duration-150 my-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logo-modal-title"
      >
        {/* Cabeçalho do Modal */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30 shrink-0">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h2 id="logo-modal-title" className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                Identidade Visual & Logotipo do Sistema
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/30 text-rose-300 border border-rose-500/40 uppercase tracking-widest">
                  PNG
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-snug">
                Substitua a logomarca exibida no topo da aplicação e nas páginas e relatórios gerados em PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensagens de Alerta / Sucesso */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-950/60 border border-rose-500/50 rounded-xl flex items-center gap-3 text-rose-200 text-xs sm:text-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 bg-emerald-950/60 border border-emerald-500/50 rounded-xl flex items-center gap-3 text-emerald-200 text-xs sm:text-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="flex-1 font-medium">{successMessage}</div>
          </div>
        )}

        {/* Seção 1: Comparativo e Pré-visualização Real nos dois ambientes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Monitor className="w-4 h-4 text-blue-400" />
              Pré-visualização nos Ambientes do Sistema
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              previewDataUrl 
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                : isCustom 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                  : 'bg-slate-800 text-slate-400'
            }`}>
              {previewDataUrl ? 'Novo arquivo selecionado (Não salvo)' : isCustom ? 'Logotipo Personalizado Ativo' : 'Brasão Padrão de Itapuranga'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {/* Visualização 1: Fundo Escuro (Topo do Sistema & Painel Plenário) */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center text-center relative overflow-hidden group">
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-slate-800/80 rounded text-[10px] font-medium text-slate-300 flex items-center gap-1">
                <Layout className="w-3 h-3 text-blue-400" />
                Topo do Sistema & Painel
              </div>
              <div className="h-28 flex items-center justify-center my-2 p-2">
                <img
                  src={activeDisplayLogo}
                  alt="Prévia em tema escuro"
                  className="max-h-24 max-w-full object-contain filter drop-shadow-md"
                />
              </div>
              <div className="text-[11px] font-bold text-slate-400">
                Fundo Escuro (#020617)
              </div>
            </div>

            {/* Visualização 2: Fundo Claro (Páginas em PDF & Relatórios Impressos) */}
            <div className="p-4 rounded-xl bg-white border border-slate-300 flex flex-col items-center justify-center text-center relative overflow-hidden group shadow-inner">
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-700 border border-slate-200 flex items-center gap-1">
                <FileText className="w-3 h-3 text-rose-600" />
                Páginas em PDF & Impressão
              </div>
              <div className="h-28 flex items-center justify-center my-2 p-2">
                <img
                  src={activeDisplayLogo}
                  alt="Prévia em tema claro"
                  className="max-h-24 max-w-full object-contain"
                />
              </div>
              <div className="text-[11px] font-bold text-slate-700">
                Fundo Claro (Papel A4 / PDF)
              </div>
            </div>
          </div>
        </div>

        {/* Seção 2: Zona de Upload Drag & Drop */}
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png"
            className="hidden"
            onChange={handleFileChange}
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center gap-2 ${
              isDragging
                ? 'border-rose-400 bg-rose-500/10 text-white scale-[1.01]'
                : 'border-slate-700 bg-slate-800/40 hover:bg-slate-800/70 hover:border-slate-500 text-slate-300'
            }`}
          >
            <div className="p-3 rounded-full bg-slate-800 text-rose-400 border border-slate-700">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm font-bold text-white hover:underline">
                Clique para selecionar
              </span>
              <span className="text-sm text-slate-400"> ou arraste o arquivo PNG aqui</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Arquivo aceito: <strong className="text-slate-300">.png</strong> (recomendado fundo transparente, até 5 MB)
            </p>
          </div>

          {/* Detalhes do arquivo carregado */}
          {fileInfo && previewDataUrl && (
            <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileCheck2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="truncate">
                  <span className="font-bold text-slate-200">{fileInfo.name}</span>
                  <span className="text-slate-400 ml-2 font-mono">
                    ({fileInfo.width}×{fileInfo.height}px • {fileInfo.sizeKb} KB)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewDataUrl(null);
                  setFileInfo(null);
                }}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium ml-2 shrink-0 cursor-pointer"
              >
                Remover
              </button>
            </div>
          )}
        </div>

        {/* Seção 3: Informações de onde o logotipo é aplicado */}
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
            Onde a nova logomarca será utilizada:
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-400 pl-5 list-disc">
            <li><strong>Topo do Sistema</strong>: Cabeçalho geral de navegação</li>
            <li><strong>Relatórios de Votação (PDF)</strong>: Timbre oficial dos extratos</li>
            <li><strong>Atas da Sessão (PDF)</strong>: Cabeçalho oficial exportado</li>
            <li><strong>Painel do Plenário</strong>: Telão digital de votação e quórum</li>
          </ul>
        </div>

        {/* Rodapé e Botões de Ação */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div>
            {isCustom && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isResetting || isSaving}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isResetting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                )}
                Restaurar Brasão Padrão
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving || isResetting}
              className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold text-slate-300 hover:bg-slate-800 border border-slate-700 transition-colors cursor-pointer"
            >
              Fechar
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!previewDataUrl || isSaving || isResetting}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-xs font-bold text-white transition-all shadow-md cursor-pointer ${
                previewDataUrl && !isSaving
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/30'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Salvar e Aplicar Logotipo
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
