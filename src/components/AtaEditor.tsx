import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Copy, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Edit3, 
  Eye, 
  RotateCcw,
  AlertCircle,
  FileDown
} from 'lucide-react';
import { ItapurangaLogo } from './ItapurangaLogo';
import { getSystemLogoDataUrl } from '../utils/systemLogo';
import jsPDF from 'jspdf';
import confetti from 'canvas-confetti';
import { AtaDraft } from '../types';

interface AtaEditorProps {
  draft: AtaDraft | null;
  onUpdateDraft: (updatedAtaText: string) => void;
  onSaveToLibrary: (approvedDraft: AtaDraft) => void;
}

export const AtaEditor: React.FC<AtaEditorProps> = ({
  draft,
  onUpdateDraft,
  onSaveToLibrary,
}) => {
  if (!draft) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 text-center bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
        <FileText className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          Nenhuma Ata Selecionada ou Gerada
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Utilize o <span className="text-blue-600 font-bold">Gerador de Ata</span> para compor uma nova Ata Plenária com auxílio da IA Gemini ou selecione um documento na Biblioteca.
        </p>
      </div>
    );
  }

  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [ataText, setAtaText] = useState(draft.fullAtaText);
  const [copied, setCopied] = useState(false);
  
  // AI Refine Section Modal
  const [showRefineModal, setShowRefineModal] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState('');
  const [selectedTextToRefine, setSelectedTextToRefine] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  // Compliance Audit Checklist
  const checkDivinaInvocation = ataText.toLowerCase().includes('deus') || ataText.toLowerCase().includes('proteção');
  const checkQuorum = ataText.toLowerCase().includes('presença') && ataText.toLowerCase().includes('quórum');
  const checkAtaAnterior = ataText.toLowerCase().includes('ata') && ataText.toLowerCase().includes('anterior');
  const checkGrandeExpediente = ataText.toLowerCase().includes('expediente') || ataText.toLowerCase().includes('palavra');
  const checkVotacao = ataText.toLowerCase().includes('aprovad') || ataText.toLowerCase().includes('votação');
  const checkSignatures = ataText.toLowerCase().includes('mesa diretora') || ataText.toLowerCase().includes('presidente');

  const complianceScore = [
    checkDivinaInvocation,
    checkQuorum,
    checkAtaAnterior,
    checkGrandeExpediente,
    checkVotacao,
    checkSignatures,
  ].filter(Boolean).length;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAtaText(e.target.value);
    onUpdateDraft(e.target.value);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(ataText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Print using native browser print styled with @media print
  const handlePrint = () => {
    window.print();
  };

  // Export as PDF via jsPDF
  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const margin = 20;
    const pageWidth = 210 - margin * 2;

    // Logo oficial da Câmara
    try {
      const logoData = getSystemLogoDataUrl();
      const imgFormat = logoData.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      doc.addImage(logoData, imgFormat, 97, 8, 16, 16);
    } catch (e) {
      console.warn('Could not add logo to Ata PDF:', e);
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(draft.sessionInfo.chamberName.toUpperCase(), 105, 30, { align: 'center' });
    doc.setFontSize(9.5);
    doc.setFont('times', 'italic');
    doc.text(`ESTADO DE ${draft.sessionInfo.state} - PODER LEGISLATIVO MUNICIPAL`, 105, 35, { align: 'center' });

    doc.setLineWidth(0.5);
    doc.line(margin, 39, 210 - margin, 39);

    doc.setFont('times', 'normal');
    doc.setFontSize(11);

    const splitLines = doc.splitTextToSize(ataText, pageWidth);
    let cursorY = 46;

    splitLines.forEach((line: string) => {
      if (cursorY > 275) {
        doc.addPage();
        cursorY = 20;
      }
      doc.text(line, margin, cursorY);
      cursorY += 6;
    });

    doc.save(`Ata_${draft.sessionInfo.sessionNumber.replace(/\s+/g, '_')}_${draft.sessionInfo.date.replace(/\//g, '-')}.pdf`);
  };

  // Export as DOCX (Plain Text File structured for MS Word)
  const handleExportDOCX = () => {
    const header = `CÂMARA MUNICIPAL DE ${draft.sessionInfo.chamberName.toUpperCase()}\nESTADO DE ${draft.sessionInfo.state} - PODER LEGISLATIVO\n\n`;
    const fullContent = header + ataText;
    const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Ata_Oficial_${draft.sessionInfo.sessionNumber.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // AI Refine Call
  const handleRefineSubmit = async () => {
    if (!refineInstruction) return;
    setIsRefining(true);
    try {
      const res = await fetch('/api/refine-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionText: selectedTextToRefine || ataText,
          instruction: refineInstruction,
          chamberName: draft.sessionInfo.chamberName,
        }),
      });
      const data = await res.json();
      if (data.success && data.refinedText) {
        if (selectedTextToRefine && ataText.includes(selectedTextToRefine)) {
          const newFull = ataText.replace(selectedTextToRefine, data.refinedText);
          setAtaText(newFull);
          onUpdateDraft(newFull);
        } else {
          setAtaText(data.refinedText);
          onUpdateDraft(data.refinedText);
        }
        setShowRefineModal(false);
        setRefineInstruction('');
        setSelectedTextToRefine('');
      }
    } catch (err) {
      console.error('Erro ao refinar com IA:', err);
    } finally {
      setIsRefining(false);
    }
  };

  // Approve & Celebration
  const handleApprove = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    const approvedDraft: AtaDraft = {
      ...draft,
      fullAtaText: ataText,
      status: 'aprovada',
      updatedAt: new Date().toISOString(),
    };
    onSaveToLibrary(approvedDraft);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Print Specific CSS */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20mm;
            background: white !important;
            color: black !important;
            font-family: 'Times New Roman', Times, serif !important;
            font-size: 12pt !important;
            line-height: 1.6 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Action Header Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm no-print">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2 flex-wrap">
              <span>Ata da {draft.sessionInfo.sessionNumber} Sessão {draft.sessionInfo.sessionType}</span>
              <span className="px-2.5 py-0.5 text-xs font-extrabold bg-green-100 text-green-800 border border-green-300 rounded-md uppercase">
                {draft.status === 'aprovada' ? 'APROVADA & ASSINADA' : 'RASCUNHO / EM REVISÃO'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
              {draft.sessionInfo.chamberName} • Realizada em {draft.sessionInfo.date}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center text-xs sm:text-sm font-bold">
            <button
              onClick={() => setMode('preview')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md transition-all cursor-pointer ${
                mode === 'preview'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-4 h-4" /> Folha Timbrada (A4)
            </button>
            <button
              onClick={() => setMode('edit')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md transition-all cursor-pointer ${
                mode === 'edit'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Edit3 className="w-4 h-4" /> Editor de Texto
            </button>
          </div>

          <button
            onClick={() => setShowRefineModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer"
            title="Ajustar trecho ou reescrever com IA Gemini"
          >
            <Sparkles className="w-4 h-4 text-blue-600" /> Refinar com IA
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs font-bold transition-colors cursor-pointer"
            title="Copiar para o Livro de Atas"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'Copiado!' : 'Copiar'}
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs font-bold transition-colors cursor-pointer"
            title="Imprimir em Papel Timbrado"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" /> Imprimir
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs font-bold transition-colors cursor-pointer"
            title="Gerar PDF Oficial"
          >
            <FileDown className="w-3.5 h-3.5 text-red-600" /> PDF
          </button>

          <button
            onClick={handleApprove}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded transition-colors shadow-sm cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Aprovar & Salvar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Document Content */}
        <div className="lg:col-span-3">
          {mode === 'preview' ? (
            /* Official Timbrada A4 View */
            <div 
              id="print-area"
              className="bg-white text-slate-900 border border-slate-200 rounded-lg p-8 sm:p-14 shadow-sm font-serif leading-relaxed text-sm sm:text-base min-h-[950px] relative"
            >
              {/* Timbre / Header Oficial da Câmara Municipal */}
              <div className="text-center border-b-2 border-slate-900 pb-6 mb-8 space-y-2">
                <div className="flex justify-center mb-2">
                  <ItapurangaLogo className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
                <h1 className="text-base sm:text-xl font-black uppercase tracking-wider font-serif">
                  {draft.sessionInfo.chamberName}
                </h1>
                <p className="text-xs sm:text-sm font-serif tracking-widest text-slate-800 italic uppercase font-bold">
                  ESTADO DE {draft.sessionInfo.state} — PODER LEGISLATIVO MUNICIPAL
                </p>
                <p className="text-xs text-slate-600 font-sans tracking-wide pt-0.5 font-medium">
                  {draft.sessionInfo.legislature} • {draft.sessionInfo.legislativeSession}
                </p>
              </div>

              {/* Body of the Official Minutes */}
              <div className="space-y-6 text-justify text-slate-950 leading-loose indent-8 font-serif">
                {ataText.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Signature Block */}
              <div className="mt-16 pt-8 border-t border-slate-300 text-center font-serif space-y-10">
                <p className="text-xs text-slate-700 italic">
                  E por ser verdade, lavrou-se a presente Ata que vai devidamente assinada pelos membros da Mesa Diretora.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 pt-6 max-w-2xl mx-auto text-xs">
                  <div className="space-y-1">
                    <div className="w-48 h-px bg-slate-900 mx-auto mb-2" />
                    <p className="font-bold">{draft.sessionInfo.presidentName}</p>
                    <p className="text-[10px] text-slate-600">Presidente da Mesa Diretora</p>
                  </div>

                  <div className="space-y-1">
                    <div className="w-48 h-px bg-slate-900 mx-auto mb-2" />
                    <p className="font-bold">{draft.sessionInfo.secretaryName}</p>
                    <p className="text-[10px] text-slate-600">1º Secretário da Mesa Diretora</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Live Raw Text Editor Mode */
            <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-blue-600" /> Editor Livre de Texto da Ata
                </span>
                <span className="text-[11px] text-slate-500">
                  Alterações refletem instantaneamente na folha timbrada
                </span>
              </div>

              <textarea
                value={ataText}
                onChange={handleTextChange}
                rows={28}
                className="w-full bg-slate-50 border border-slate-200 rounded p-4 text-xs sm:text-sm text-slate-900 font-mono leading-relaxed outline-none focus:border-blue-600"
              />
            </div>
          )}
        </div>

        {/* Right Sidebar: Parliamentary Rule Validation & AI Tools */}
        <div className="lg:col-span-1 space-y-6 no-print">
          {/* Regimento Interno Verification Audit */}
          <div className="bg-[#1e293b] rounded-lg border border-slate-700 p-4 text-white shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Validador Regimental
                </h3>
              </div>
              <span className="text-xs font-bold text-white bg-blue-600/30 px-2 py-0.5 rounded border border-blue-500/40">
                {complianceScore}/6 OK
              </span>
            </div>

            <p className="text-[11px] text-slate-300">
              Verificação das cláusulas regimentais obrigatórias:
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkDivinaInvocation ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkDivinaInvocation ? '✓' : '•'}
                </span>
                <span className={checkDivinaInvocation ? 'text-slate-200' : 'text-slate-500'}>
                  Invocação Divina e Abertura
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkQuorum ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkQuorum ? '✓' : '•'}
                </span>
                <span className={checkQuorum ? 'text-slate-200' : 'text-slate-500'}>
                  Verificação de Quórum Regimental
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkAtaAnterior ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkAtaAnterior ? '✓' : '•'}
                </span>
                <span className={checkAtaAnterior ? 'text-slate-200' : 'text-slate-500'}>
                  Apreciação da Ata Anterior
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkVotacao ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkVotacao ? '✓' : '•'}
                </span>
                <span className={checkVotacao ? 'text-slate-200' : 'text-slate-500'}>
                  Votações e Ementas da Ordem do Dia
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkGrandeExpediente ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkGrandeExpediente ? '✓' : '•'}
                </span>
                <span className={checkGrandeExpediente ? 'text-slate-200' : 'text-slate-500'}>
                  Resumos do Grande Expediente
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${checkSignatures ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {checkSignatures ? '✓' : '•'}
                </span>
                <span className={checkSignatures ? 'text-slate-200' : 'text-slate-500'}>
                  Cláusula de Fechamento e Assinaturas
                </span>
              </div>
            </div>
          </div>

          {/* Quick AI Refine Card */}
          <div className="bg-[#1e293b] rounded-lg border border-slate-700 p-4 space-y-3 shadow-sm text-white">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>Ajustes Rápidos com IA</span>
            </div>

            <p className="text-[11px] text-slate-300">
              Solicite alterações como "tornar mais formal o parágrafo X" ou "corrigir nome do vereador".
            </p>

            <button
              onClick={() => setShowRefineModal(true)}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded transition-colors cursor-pointer"
            >
              Abrir Refinador Gemini
            </button>
          </div>
        </div>
      </div>

      {/* AI Refine Modal */}
      {showRefineModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-xl w-full p-5 space-y-4 shadow-xl text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                <Sparkles className="w-4 h-4" /> Refinar Texto da Ata com IA Gemini
              </div>
              <button
                onClick={() => setShowRefineModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-bold">
                  Trecho Específico a Alterar (Opcional):
                </label>
                <textarea
                  value={selectedTextToRefine}
                  onChange={(e) => setSelectedTextToRefine(e.target.value)}
                  rows={3}
                  placeholder="Cole aqui apenas o parágrafo ou trecho que deseja modificar..."
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-slate-900 outline-none focus:border-blue-600 resize-none font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-bold">
                  Instrução do Redator para a IA:
                </label>
                <input
                  type="text"
                  value={refineInstruction}
                  onChange={(e) => setRefineInstruction(e.target.value)}
                  placeholder="Ex: Deixar a fala do Vereador Zé Eduardo em tom mais solene de 3 linhas."
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowRefineModal(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded cursor-pointer"
              >
                Cancelar
              </button>
              <button
                disabled={isRefining || !refineInstruction}
                onClick={handleRefineSubmit}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded shadow-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isRefining ? 'Reescrevendo...' : 'Aplicar Alteração com IA'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
