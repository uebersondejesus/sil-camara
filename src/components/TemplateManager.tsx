import React, { useState } from 'react';
import { FileCode, RotateCcw, Save, Sparkles, Copy } from 'lucide-react';
import { DEFAULT_TEMPLATE_MODEL } from '../data/defaults';

interface TemplateManagerProps {
  referenceTemplate: string;
  onUpdateTemplate: (templateText: string) => void;
}

export const TemplateManager: React.FC<TemplateManagerProps> = ({
  referenceTemplate,
  onUpdateTemplate,
}) => {
  const [templateText, setTemplateText] = useState(referenceTemplate || DEFAULT_TEMPLATE_MODEL);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onUpdateTemplate(templateText);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleRestoreDefault = () => {
    setTemplateText(DEFAULT_TEMPLATE_MODEL);
    onUpdateTemplate(DEFAULT_TEMPLATE_MODEL);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-white/10 flex items-center justify-center text-blue-400 border border-white/20 shrink-0">
            <FileCode className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-sans">
              Modelo Padrão de Ata de Referência da Câmara
            </h2>
            <p className="text-xs text-slate-300">
              A IA Gemini usará a estrutura abaixo como gabarito oficial para formatar todas as Atas Plenárias.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRestoreDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded text-xs font-bold transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-300" /> Restaurar Padrão
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> {saved ? 'Salvo com Sucesso!' : 'Salvar Modelo'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Estrutura de Referência da Ata
              </span>
              <span className="text-[11px] text-slate-500">
                Você pode colar aqui uma Ata Real já aprovada na sua Câmara
              </span>
            </div>

            <textarea
              value={templateText}
              onChange={(e) => setTemplateText(e.target.value)}
              rows={26}
              className="w-full bg-slate-50 border border-slate-200 rounded p-4 text-xs font-mono text-slate-900 leading-relaxed outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Dynamic Tags Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Sparkles className="w-4 h-4 text-blue-600" /> Tags de Substituição Dinâmica
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Use as marcadores abaixo dentro do seu texto para indicar onde a IA deve preencher os dados reais da sessão:
            </p>

            <div className="space-y-2 text-xs font-mono">
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-blue-700 font-bold">[NÚMERO_SESSÃO]</span>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">Ex: 14ª Sessão Ordinária</p>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-blue-700 font-bold">[DATA]</span>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">Ex: 07 de agosto de 2026</p>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-blue-700 font-bold">[LISTA_VEREADORES_PRESENTES]</span>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">Nomes dos vereadores presentes</p>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-blue-700 font-bold">[RESUMO_IMPESSOAL_DE_2_A_4_LINHAS]</span>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">Para discursos do Grande Expediente</p>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-blue-700 font-bold">[RESULTADO_VOTAÇÃO]</span>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">Aprovado por unanimidade, etc.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
