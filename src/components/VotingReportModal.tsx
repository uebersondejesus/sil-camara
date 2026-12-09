import React, { useState, useMemo, useRef } from 'react';
import { 
  Printer, 
  Copy, 
  Check, 
  X, 
  FileText, 
  Layers, 
  Vote, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Clock, 
  User, 
  Crown, 
  ChevronDown,
  Building2,
  Calendar,
  Sparkles,
  Download,
  Loader2
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ItapurangaLogo } from './ItapurangaLogo';
import { getSystemLogoDataUrl } from '../utils/systemLogo';
import { PlenarySession, PlenaryAgendaItem } from '../data/plenaryData';
import { Councillor } from '../types';
import { 
  getItemVotingSummary, 
  resolveCouncillorVote,
  generateIndividualVotingReportText, 
  generateGeneralSessionVotingReportText,
  getPresidingPresidentName,
  formatBrazilianDate,
  exportIndividualVotingBoardPdf,
  exportBatchVotingBoardPdf,
  exportConsolidatedVotingMatrixPdf,
  exportAllVotedProjectsVotingBoardPdf,
  getVotedAgendaItems
} from '../utils/votingReportUtils';
import { 
  formatAbbreviatedName, 
  formatAbbreviatedRole, 
  formatDisplayNameWithPrefix,
  getCouncillorPrefix 
} from '../utils/councillorFormatters';

interface VotingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: PlenarySession;
  councillors: Councillor[];
  initialSelectedItemId?: string | null;
  chamberName?: string;
}

export const VotingReportModal: React.FC<VotingReportModalProps> = ({
  isOpen,
  onClose,
  session,
  councillors,
  initialSelectedItemId,
  chamberName = 'Câmara Municipal de Itapuranga'
}) => {
  // Mode: 'geral' (All projects matrix summary), 'individual' (Specific project), 'massa' (Full voting boards batch), or 'matriz' (Comparative Matrix Grid)
  const [viewMode, setViewMode] = useState<'geral' | 'individual' | 'massa' | 'matriz'>(() => {
    return initialSelectedItemId ? 'individual' : 'geral';
  });

  // Selected item when in 'individual' mode
  const [selectedItemId, setSelectedItemId] = useState<string>(() => {
    if (initialSelectedItemId) return initialSelectedItemId;
    return session.agendaItems[0]?.id || '';
  });

  const [copied, setCopied] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Update selected item if initialSelectedItemId changes
  React.useEffect(() => {
    if (initialSelectedItemId) {
      setViewMode('individual');
      setSelectedItemId(initialSelectedItemId);
    }
  }, [initialSelectedItemId]);

  const handleExportIndividualPdfDirect = (itemToExport?: PlenaryAgendaItem) => {
    const it = itemToExport || selectedItem;
    if (!it) return;
    try {
      setIsGeneratingPdf(true);
      exportIndividualVotingBoardPdf(session, it, councillors, chamberName);
      setFeedbackToast({
        type: 'success',
        message: `Quadro de Votação do ${it.type} nº ${it.number} gerado com sucesso!`
      });
      setTimeout(() => setFeedbackToast(null), 3500);
    } catch (err) {
      console.error('Erro ao exportar PDF individual:', err);
      setFeedbackToast({
        type: 'error',
        message: 'Não foi possível gerar o PDF da matéria.'
      });
      setTimeout(() => setFeedbackToast(null), 3500);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportBatchPdfDirect = (onlyVoted: boolean = true) => {
    try {
      setIsGeneratingPdf(true);
      const res = exportBatchVotingBoardPdf(session, councillors, { onlyVoted, chamberName });
      setFeedbackToast({
        type: 'success',
        message: `Caderno oficial com ${res.count} Quadros de Votação (todos os projetos votados) baixado com sucesso!`
      });
      setTimeout(() => setFeedbackToast(null), 4000);
    } catch (err) {
      console.error('Erro ao exportar PDF em massa:', err);
      setFeedbackToast({
        type: 'error',
        message: 'Erro ao gerar o relatório em massa.'
      });
      setTimeout(() => setFeedbackToast(null), 3500);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportMatrixPdf = () => {
    try {
      setIsGeneratingPdf(true);
      const res = exportConsolidatedVotingMatrixPdf(session, councillors, chamberName);
      setFeedbackToast({
        type: 'success',
        message: `Mapa Geral de Votações em PDF (${res.count} projetos votados) baixado com sucesso!`
      });
      setTimeout(() => setFeedbackToast(null), 4000);
    } catch (err) {
      console.error('Erro ao exportar Mapa de Votação em PDF:', err);
      setFeedbackToast({
        type: 'error',
        message: 'Erro ao gerar o Mapa Geral de Votações.'
      });
      setTimeout(() => setFeedbackToast(null), 3500);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const items = session.agendaItems || [];
  const votedItems = useMemo(() => getVotedAgendaItems(session), [session]);
  const selectedItem = items.find(i => i.id === selectedItemId) || items[0];

  // Consolidated statistics for general report
  const generalStats = useMemo(() => {
    const total = items.length;
    const approved = items.filter(i => i.result === 'aprovado').length;
    const rejected = items.filter(i => i.result === 'rejeitado').length;
    const pending = total - approved - rejected;
    const presentAttendance = (session.councillorsAttendance || []).filter(c => c.status === 'presente').length;
    return { total, approved, rejected, pending, presentAttendance };
  }, [items, session.councillorsAttendance]);

  const presidingPresidentName = getPresidingPresidentName(session.sessionInfo);
  const formattedSessionDate = formatBrazilianDate(session.sessionInfo.date);

  // Selected individual item summary
  const individualSummary = useMemo(() => {
    if (!selectedItem) return null;
    return getItemVotingSummary(selectedItem, councillors, session.councillorsAttendance, presidingPresidentName);
  }, [selectedItem, councillors, session.councillorsAttendance, presidingPresidentName]);

  // Direct Vector PDF Generator as a guaranteed 100% reliable fallback
  const generateDirectVectorPdf = (fileName: string) => {
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Header with Coat of Arms / Official Logo
      try {
        const logoData = getSystemLogoDataUrl();
        const imgFormat = logoData.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
        pdf.addImage(logoData, imgFormat, 15, 12, 22, 22);
      } catch (e) {
        console.warn('Could not add logo to PDF:', e);
      }

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.setTextColor(15, 23, 42);
      pdf.text('CÂMARA MUNICIPAL DE ITAPURANGA', 42, 18);

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 116, 139);
      pdf.text('ESTADO DE GOIÁS — PODER LEGISLATIVO', 42, 24);
      pdf.text('SISTEMA ELETRÔNICO DE VOTAÇÃO E REGISTRO PLENÁRIO', 42, 29);

      pdf.setDrawColor(15, 23, 42);
      pdf.setLineWidth(0.6);
      pdf.line(15, 36, 195, 36);

      // Session Metadata
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 91, 142);
      const sessionTitle = `${session.sessionInfo.sessionNumber || ''} SESSÃO ${String(session.sessionInfo.sessionType || '').toUpperCase()} — ${formatBrazilianDate(session.sessionInfo.date)}`;
      pdf.text(sessionTitle, 15, 43);

      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(51, 65, 85);
      pdf.text(`Presidente em Exercício: ${presidingPresidentName}`, 15, 49);
      pdf.text(`1º Secretário: ${session.sessionInfo.secretaryName || 'Divino Teixeira de Rezende'}`, 15, 54);

      let curY = 62;

      if (viewMode === 'individual' && selectedItem && individualSummary) {
        // Individual Report
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(15, 23, 42);
        pdf.text(`RELATÓRIO OFICIAL DE VOTAÇÃO NOMINAL`, 15, curY);
        curY += 6;
        pdf.setFontSize(10);
        pdf.setTextColor(30, 41, 59);
        pdf.text(`Matéria: ${selectedItem.type} nº ${selectedItem.number}`, 15, curY);
        curY += 5;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.text(`Autor: ${selectedItem.author || 'Poder Executivo'}`, 15, curY);
        curY += 5;

        const splitEmenta = pdf.splitTextToSize(`Ementa: ${selectedItem.summary || ''}`, 180);
        pdf.text(splitEmenta, 15, curY);
        curY += splitEmenta.length * 4.5 + 4;

        // Table Header
        pdf.setFillColor(241, 245, 249);
        pdf.rect(15, curY, 180, 7, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(15, 23, 42);
        pdf.text('PARLAMENTAR (VER. / VERª.)', 18, curY + 5);
        pdf.text('PARTIDO', 105, curY + 5);
        pdf.text('CARGO NA SESSÃO', 130, curY + 5);
        pdf.text('VOTO', 170, curY + 5);
        curY += 9;

        // Votes
        pdf.setFont('helvetica', 'normal');
        for (const v of individualSummary.votes) {
          if (curY > 270) {
            pdf.addPage();
            curY = 20;
          }
          const isPres = v.isPresidingPresident;
          const abbrev = formatAbbreviatedName(v.parliamentaryName);
          const roleStr = isPres ? 'Presidência' : formatAbbreviatedRole(v.role, v.parliamentaryName);
          const voteText = v.vote === 'sim' ? 'SIM' : v.vote === 'nao' ? 'NÃO' : v.vote === 'abstencao' ? 'ABSTENÇÃO' : v.vote === 'nao_vota' ? 'NÃO VOTA' : 'AUSENTE';

          if (v.vote === 'sim') pdf.setTextColor(16, 120, 60);
          else if (v.vote === 'nao') pdf.setTextColor(180, 20, 40);
          else if (v.vote === 'nao_vota') pdf.setTextColor(100, 60, 160);
          else pdf.setTextColor(50, 50, 50);

          pdf.text(abbrev, 18, curY);
          pdf.setTextColor(70, 70, 70);
          pdf.text(v.party || '-', 105, curY);
          pdf.text(roleStr, 130, curY);

          pdf.setFont('helvetica', 'bold');
          pdf.text(voteText, 170, curY);
          pdf.setFont('helvetica', 'normal');
          curY += 5.5;
        }

        // Totals
        curY += 4;
        pdf.setDrawColor(200, 200, 200);
        pdf.line(15, curY, 195, curY);
        curY += 6;
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.setTextColor(15, 23, 42);
        pdf.text(`TOTAL: SIM: ${individualSummary.simCount} | NÃO: ${individualSummary.naoCount} | ABST.: ${individualSummary.absCount} | NÃO VOTA: ${individualSummary.naoVotaCount}`, 15, curY);
        curY += 6;
        pdf.text(`RESULTADO: ${individualSummary.result.toUpperCase()}`, 15, curY);
      } else {
        // General Report (All Items)
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(15, 23, 42);
        pdf.text(`RELATÓRIO GERAL CONSOLIDADO DE VOTAÇÕES`, 15, curY);
        curY += 8;

        for (const item of items) {
          const itemSummary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);
          if (curY > 255) {
            pdf.addPage();
            curY = 20;
          }

          pdf.setFillColor(245, 247, 250);
          pdf.rect(15, curY, 180, 7, 'F');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9.5);
          pdf.setTextColor(15, 23, 42);
          pdf.text(`${item.type} nº ${item.number} — ${itemSummary.result.toUpperCase()}`, 18, curY + 5);
          curY += 10;

          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(8.5);
          pdf.setTextColor(70, 70, 70);
          const splitEmenta = pdf.splitTextToSize(`Ementa: ${item.summary || ''}`, 175);
          pdf.text(splitEmenta, 18, curY);
          curY += splitEmenta.length * 4 + 3;

          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(8.5);
          pdf.setTextColor(0, 91, 142);
          pdf.text(`Placar: SIM (${itemSummary.simCount}) | NÃO (${itemSummary.naoCount}) | ABST (${itemSummary.absCount}) | NÃO VOTA (${itemSummary.naoVotaCount})`, 18, curY);
          curY += 7;
        }
      }

      // Signatures
      if (curY > 240) {
        pdf.addPage();
        curY = 30;
      } else {
        curY = Math.max(curY + 15, 240);
      }

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.setTextColor(50, 50, 50);
      pdf.line(25, curY, 85, curY);
      pdf.line(125, curY, 185, curY);
      pdf.text(presidingPresidentName, 55, curY + 4, { align: 'center' });
      pdf.text('Presidente em Exercício', 55, curY + 8, { align: 'center' });
      pdf.text(session.sessionInfo.secretaryName || 'Divino Teixeira de Rezende', 155, curY + 4, { align: 'center' });
      pdf.text('1º Secretário', 155, curY + 8, { align: 'center' });

      pdf.save(fileName);
      return true;
    } catch (e) {
      console.error('Vector PDF generation failed:', e);
      return false;
    }
  };

  // Robust PDF Generation using html2canvas and jsPDF, with vector fallback
  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true);
    const cleanSessionNum = (session.sessionInfo.sessionNumber || 'Sessao').replace(/[^0-9a-zA-Z]/g, '_');
    const cleanDate = (session.sessionInfo.date || '').replace(/[^0-9]/g, '_');
    const itemNum = selectedItem ? `_Item_${selectedItem.number.replace(/[^0-9a-zA-Z]/g, '_')}` : '';
    const fileName = `Relatorio_Votacao_Itapuranga_${cleanSessionNum}_${cleanDate}${viewMode === 'individual' ? itemNum : '_Geral'}.pdf`;

    const printElement = document.getElementById('voting-report-print-canvas');

    try {
      if (!printElement) {
        generateDirectVectorPdf(fileName);
        return;
      }

      // High-resolution canvas capture
      const canvas = await html2canvas(printElement, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: printElement.scrollWidth || 1024,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210; // A4 width mm
      const pageHeight = 297; // A4 height mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if content exceeds 1 page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save and download PDF directly
      pdf.save(fileName);
    } catch (error) {
      console.warn('Canvas PDF rendering error, executing guaranteed vector fallback:', error);
      generateDirectVectorPdf(fileName);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Robust Browser Print Handler with iframe isolation & direct PDF fallback
  const handlePrint = () => {
    const printElement = document.getElementById('voting-report-print-canvas');
    if (!printElement) {
      handleGeneratePdf();
      return;
    }

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!doc) {
        handleGeneratePdf();
        return;
      }

      const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
        .map(el => el.outerHTML)
        .join('\n');

      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="utf-8" />
            <title>Relatório de Votação - ${chamberName}</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css">
            ${styles}
            <style>
              @page {
                size: A4 portrait;
                margin: 10mm 8mm 10mm 8mm;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                color: #0f172a;
                background: #ffffff;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                margin: 0;
                padding: 0;
              }
              .print-break-inside-avoid {
                break-inside: avoid;
                page-break-inside: avoid;
              }
              .footer-blue-banner {
                background-color: #005b8e !important;
                color: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            </style>
          </head>
          <body class="bg-white p-4">
            <div style="max-width: 100%; margin: 0 auto;">
              ${printElement.innerHTML}
            </div>
          </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          const printed = iframe.contentWindow?.print();
        } catch (err) {
          console.warn('Iframe print error, triggering direct PDF download fallback', err);
          handleGeneratePdf();
        } finally {
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 2000);
        }
      }, 350);
    } catch (e) {
      console.warn('Print trigger error, downloading PDF instead', e);
      handleGeneratePdf();
    }
  };

  // Copy to clipboard handler
  const handleCopyText = () => {
    let text = '';
    if (viewMode === 'geral') {
      text = generateGeneralSessionVotingReportText(session, councillors);
    } else if (selectedItem) {
      text = generateIndividualVotingReportText(session, selectedItem, councillors);
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  if (!isOpen) return null;

  return (
    <div id="voting-report-modal" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col justify-start items-center overflow-y-auto p-2 sm:p-4 md:p-6 print:p-0 print:bg-white print:static print:overflow-visible">
      {/* Print isolation style */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #voting-report-print-canvas, #voting-report-print-canvas * {
            visibility: visible !important;
          }
          #voting-report-print-canvas {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Container Window */}
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl flex flex-col border border-slate-200 overflow-hidden my-auto print:border-none print:shadow-none print:rounded-none print:w-full print:max-w-none">
        
        {/* Top Floating Control Bar (Hidden on Print) */}
        <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 border border-blue-500/40 rounded-xl text-blue-400">
              <Vote className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-blue-400">
                  Emissão de Relatório de Votação Nominal
                </span>
                <span className="text-slate-400 text-xs">•</span>
                <span className="text-xs font-bold text-slate-300">
                  {session.sessionInfo.sessionNumber} {session.sessionInfo.sessionType.toUpperCase()} ({formattedSessionDate})
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate max-w-md sm:max-w-xl">
                {viewMode === 'geral' 
                  ? 'Relatório Geral Consolidado de Todas as Votações da Sessão' 
                  : viewMode === 'matriz'
                  ? 'Mapa Geral Consolidado — Matriz de Todos os Vereadores x Projetos Votados'
                  : viewMode === 'massa'
                  ? 'Caderno Completo dos Quadros de Votação de Todos os Projetos Votados'
                  : `Quadro Individual: ${selectedItem ? `${selectedItem.type} nº ${selectedItem.number}` : 'Matéria'}`}
              </h2>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="btn-copy-voting-text"
              onClick={handleCopyText}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
              title="Copiar texto formal para a área de transferência"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
            </button>

            {/* DIRECT INDIVIDUAL PDF BUTTON */}
            <button
              id="btn-export-individual-pdf"
              onClick={() => handleExportIndividualPdfDirect()}
              disabled={isGeneratingPdf || !selectedItem}
              className="px-3.5 py-2 bg-blue-700 hover:bg-blue-600 disabled:bg-blue-900 text-white text-xs font-black rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 border border-blue-400/40"
              title="Baixar diretamente o Quadro Oficial de Votação Nominal desta matéria em formato PDF A4"
            >
              <FileText className="w-4 h-4 text-blue-200" />
              <span>Quadro Desta Matéria (PDF)</span>
            </button>

            {/* DIRECT BATCH PDF BUTTON (TODOS OS PROJETOS VOTADOS - CADERNO) */}
            <button
              id="btn-export-batch-pdf"
              onClick={() => handleExportBatchPdfDirect(true)}
              disabled={isGeneratingPdf || votedItems.length === 0}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-black rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 border border-emerald-400/50"
              title="Exportar Caderno Completo com os Quadros de Votação de todos os projetos votados (PDF em Lote)"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Gerando PDF...</span>
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4 text-emerald-200" />
                  <span>Quadros dos Projetos Votados (Caderno PDF)</span>
                </>
              )}
            </button>

            {/* DIRECT CONSOLIDATED MATRIX PDF BUTTON (MAPA GERAL) */}
            <button
              id="btn-export-matrix-pdf"
              onClick={handleExportMatrixPdf}
              disabled={isGeneratingPdf || votedItems.length === 0}
              className="px-3.5 py-2 bg-indigo-700 hover:bg-indigo-600 disabled:bg-indigo-900 text-white text-xs font-black rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 border border-indigo-400/40"
              title="Exportar Mapa Geral Consolidado de Votação em PDF (Matriz de Todos os Vereadores x Todos os Projetos Votados - Paisagem A4)"
            >
              <Vote className="w-4 h-4 text-indigo-200" />
              <span>Mapa Geral (Matriz PDF)</span>
            </button>

            {/* BROWSER PRINT BUTTON */}
            <button
              id="btn-print-voting-report"
              onClick={handlePrint}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
              title="Imprimir via Navegador / Impressora"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span>Imprimir</span>
            </button>

            <button
              id="btn-close-voting-modal"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Fechar Relatório"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feedback Toast Notification */}
        {feedbackToast && (
          <div className={`px-4 py-2 text-xs font-black text-center flex items-center justify-center gap-2 print:hidden ${
            feedbackToast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'
          }`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>{feedbackToast.message}</span>
          </div>
        )}

        {/* View Switcher & Filter Toolbar (Hidden on Print) */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-300 shadow-2xs flex-wrap">
            <button
              id="tab-view-report-geral"
              onClick={() => setViewMode('geral')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'geral'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>1. Resumo Geral ({items.length} Matérias)</span>
            </button>

            <button
              id="tab-view-report-individual"
              onClick={() => setViewMode('individual')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'individual'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>2. Quadro Individual</span>
            </button>

            <button
              id="tab-view-report-massa"
              onClick={() => setViewMode('massa')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'massa'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>3. Quadros em Lote ({votedItems.length} Votados)</span>
            </button>

            <button
              id="tab-view-report-matriz"
              onClick={() => setViewMode('matriz')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'matriz'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Vote className="w-4 h-4" />
              <span>4. Mapa Geral Consolidado (Matriz)</span>
            </button>
          </div>

          {/* Individual Project Selector Dropdown */}
          {viewMode === 'individual' && items.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600 whitespace-nowrap">Selecionar Matéria:</span>
              <div className="relative min-w-[280px]">
                <select
                  id="select-voting-item"
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-extrabold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none pr-8 cursor-pointer shadow-2xs"
                >
                  {items.map((it, idx) => (
                    <option key={it.id} value={it.id}>
                      #{idx + 1} - {it.type} nº {it.number} ({it.result.toUpperCase()})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* OFFICIAL PAPER DOCUMENT PREVIEW (PRINTABLE CANVAS)                        */}
        {/* ========================================================================= */}
        <div className="bg-slate-200/60 p-3 sm:p-6 md:p-8 overflow-y-auto max-h-[calc(88vh-110px)] print:max-h-none print:p-0 print:bg-white print:overflow-visible">
          <div 
            id="voting-report-print-canvas"
            ref={printAreaRef}
            className="bg-white border-2 border-slate-300 rounded-xl p-6 sm:p-10 md:p-12 max-w-4xl mx-auto shadow-xl text-slate-900 font-sans print:shadow-none print:border-0 print:p-0 print:max-w-none"
          >
            
            {/* ----------------------------------------------------------------- */}
            {/* OFFICIAL HEADER TIMBRE                                            */}
            {/* ----------------------------------------------------------------- */}
            <header className="border-b-2 border-slate-900 pb-4 mb-4">
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="shrink-0">
                  <ItapurangaLogo className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-950 font-sans leading-none">
                    Câmara Municipal de Itapuranga
                  </h1>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1.5">
                    Estado de Goiás
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block px-3 py-1 bg-slate-100 border border-slate-300 rounded-md font-mono text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                  {viewMode === 'geral'
                    ? 'RELATÓRIO GERAL DE VOTAÇÕES NOMINAIS — ORDEM DO DIA'
                    : 'RELATÓRIO INDIVIDUAL DE VOTAÇÃO NOMINAL — ORDEM DO DIA'}
                </span>
                <span className="text-xs font-bold text-slate-600 font-mono">
                  DATA DA SESSÃO: {formattedSessionDate}
                </span>
              </div>
            </header>

            {/* Session Regimental Metadata Box */}
            <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                <div>
                  <span className="text-slate-500 font-bold block uppercase text-[10px]">Sessão Plenária</span>
                  <span className="font-black text-slate-900">
                    {session.sessionInfo.sessionNumber} Sessão {session.sessionInfo.sessionType.toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block uppercase text-[10px]">Data & Horário</span>
                  <span className="font-extrabold text-slate-900">
                    {formattedSessionDate} • {session.sessionInfo.startTime}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block uppercase text-[10px]">Legislatura</span>
                  <span className="font-extrabold text-slate-900">
                    {session.sessionInfo.legislature}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block uppercase text-[10px]">Local</span>
                  <span className="font-extrabold text-slate-900">
                    {session.sessionInfo.location}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 font-bold">Presidente dos Trabalhos: </span>
                  <span className="font-black text-slate-900">
                    {formatAbbreviatedName(presidingPresidentName || session.sessionInfo.presidentName)}
                    {(session.sessionInfo.substitutedPresidentName || (presidingPresidentName && presidingPresidentName !== session.sessionInfo.presidentName)) ? ' (em exercício)' : ''}
                  </span>
                </div>
                {session.sessionInfo.substitutedVicePresidentName && (
                  <div>
                    <span className="text-slate-500 font-bold">Vice-Presidente: </span>
                    <span className="font-black text-slate-900">
                      {formatAbbreviatedName(session.sessionInfo.substitutedVicePresidentName)} (substituto)
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-slate-500 font-bold">1º Secretário da Mesa: </span>
                  <span className="font-black text-slate-900">
                    {formatAbbreviatedName(session.sessionInfo.substitutedSecretaryName || session.sessionInfo.secretaryName)}
                    {session.sessionInfo.substitutedSecretaryName ? ' (ad hoc)' : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* =============================================================== */}
            {/* VIEW 1: RELATÓRIO GERAL DA SESSÃO COM TODOS OS PROJETOS         */}
            {/* =============================================================== */}
            {viewMode === 'geral' && (
              <div className="mt-6 space-y-6">
                {/* Executive Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Matérias Votadas</span>
                    <span className="text-xl font-black text-slate-900">{generalStats.total}</span>
                  </div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase block">Aprovadas</span>
                    <span className="text-xl font-black text-emerald-800">{generalStats.approved}</span>
                  </div>
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                    <span className="text-[10px] font-bold text-rose-700 uppercase block">Rejeitadas</span>
                    <span className="text-xl font-black text-rose-800">{generalStats.rejected}</span>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                    <span className="text-[10px] font-bold text-blue-700 uppercase block">Presença Plenária</span>
                    <span className="text-xl font-black text-blue-900">
                      {generalStats.presentAttendance} / {councillors.length}
                    </span>
                  </div>
                </div>

                {/* Banner de Exportação em Massa / Caderno Completo */}
                <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md print:hidden border border-blue-800/80">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span className="text-xs font-black uppercase tracking-wider text-blue-300">
                        Exportação em Massa dos Quadros de Votação
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Gere o relatório consolidado em PDF contendo o <strong>Quadro de Votação Nominal completo de cada matéria</strong> apreciada nesta sessão.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExportBatchPdfDirect(false)}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0 transition-all border border-emerald-400 active:scale-95"
                    title="Exportar todos os quadros de votação em lote em um único PDF oficial"
                  >
                    <Download className="w-4 h-4" />
                    <span>EXPORTAR TODOS EM MASSA (PDF)</span>
                  </button>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* DETALHAMENTO NOMINAL DE CADA MATÉRIA DA ORDEM DO DIA          */}
                {/* ------------------------------------------------------------- */}
                <section className="space-y-4 pt-2">
                  <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <Vote className="w-4 h-4 text-blue-700 print:hidden" />
                      <span>DETALHAMENTO NOMINAL DE CADA MATÉRIA DA ORDEM DO DIA</span>
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500 font-bold">
                      {items.length} {items.length === 1 ? 'Matéria Deliberada' : 'Matérias Deliberadas'}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 border border-dashed border-slate-300 rounded-xl">
                      Nenhuma matéria incluída na Ordem do Dia desta sessão.
                    </div>
                  ) : (
                    items.map((item, idx) => {
                      const summary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);

                      return (
                        <div key={item.id} className="border border-slate-300 rounded-xl p-4 bg-slate-50/50 space-y-3 print:break-inside-avoid">
                          {/* Header Item */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-black text-xs bg-slate-200 text-slate-900 px-2 py-0.5 rounded">
                                  ITEM #{idx + 1}
                                </span>
                                <span className="font-black text-sm text-slate-900">
                                  {item.type} nº {item.number}
                                </span>
                                <span className="text-xs text-slate-600 font-bold">
                                  • Autor: {formatAbbreviatedName(item.author)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-800 mt-1 leading-relaxed line-clamp-2">
                                {item.summary}
                              </p>
                            </div>

                            <div className="shrink-0 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleExportIndividualPdfDirect(item)}
                                className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-extrabold text-[11px] rounded-lg border border-blue-300 transition-colors flex items-center gap-1 cursor-pointer print:hidden shadow-2xs"
                                title="Baixar diretamente o Quadro Oficial em PDF desta matéria"
                              >
                                <Download className="w-3.5 h-3.5 text-blue-600" />
                                <span>Quadro PDF</span>
                              </button>

                              <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase border ${
                                summary.result === 'aprovado'
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                  : summary.result === 'rejeitado'
                                  ? 'bg-rose-100 text-rose-900 border-rose-300'
                                  : 'bg-amber-100 text-amber-900 border-amber-300'
                              }`}>
                                {summary.resultLabel}
                              </span>
                            </div>
                          </div>

                          {/* Quórum & Placar Info */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Quórum Exigido:</span>
                              <span className="font-bold text-slate-800">{summary.quorumLabel}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Modalidade:</span>
                              <span className="font-bold text-slate-800">{summary.votingTypeLabel}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Fase Deliberativa:</span>
                              <span className="font-bold text-slate-800">
                                {item.stage ? item.stage.replace(/_/g, ' ').toUpperCase() : 'DISCUSSÃO ÚNICA'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Placar:</span>
                              <span className="font-black text-slate-900">
                                {summary.simCount} SIM | {summary.naoCount} NÃO | {summary.absCount} ABS
                                {summary.naoVotaCount > 0 ? ` | ${summary.naoVotaCount} NÃO VOTA` : ''}
                              </span>
                            </div>
                          </div>

                          {/* Presidência Observação */}
                          {summary.presidentVoted && summary.presidentVoteReason ? (
                            <div className="text-[11px] text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1 rounded-md font-bold">
                              {summary.presidentVoteReason}
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-600 bg-slate-100 px-3 py-1 rounded-md">
                              <span className="font-bold">Nota Regimental:</span> O Presidente da Mesa não vota regimentalmente nesta matéria.
                            </div>
                          )}

                          {/* Grid / Tabela Compacta de Votação Nominal dos Vereadores (Ver. / Verª.) */}
                          <div className="pt-1">
                            <span className="text-[10px] uppercase font-black tracking-wider text-slate-500 block mb-1">
                              Votação Nominal dos Parlamentares (Ver. / Verª.):
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 text-xs">
                              {summary.votes.map(v => {
                                let badgeColor = 'bg-slate-100 text-slate-700 border-slate-300';
                                if (v.vote === 'sim') badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-black';
                                if (v.vote === 'nao') badgeColor = 'bg-rose-50 text-rose-800 border-rose-300 font-black';
                                if (v.vote === 'abstencao') badgeColor = 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
                                if (v.vote === 'nao_vota') badgeColor = 'bg-purple-50 text-purple-800 border-purple-300 font-bold';
                                if (v.vote === 'ausente') badgeColor = 'bg-slate-100 text-slate-400 border-slate-200 italic line-through';

                                const abbreviatedName = formatAbbreviatedName(v.parliamentaryName);

                                return (
                                  <div 
                                    key={v.councillorId} 
                                    className={`p-1.5 rounded-md border flex items-center justify-between gap-1 text-[11px] ${badgeColor}`}
                                  >
                                    <div className="truncate">
                                      <span className="font-bold">{abbreviatedName}</span>
                                      <span className="text-[10px] opacity-75 ml-1">({v.party})</span>
                                    </div>
                                    <span className="text-[10px] uppercase font-black shrink-0 px-1 py-0.2 bg-white/70 rounded">
                                      {v.vote === 'nao_vota' ? 'NÃO VOTA' : v.vote.toUpperCase()}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </section>
              </div>
            )}

            {/* =============================================================== */}
            {/* VIEW 2: RELATÓRIO INDIVIDUAL DETALHADO POR PROJETO              */}
            {/* =============================================================== */}
            {viewMode === 'individual' && selectedItem && individualSummary && (
              <div className="mt-6 space-y-6">
                {/* Big Proposition Details Banner */}
                <div className="border-2 border-slate-900 rounded-xl p-5 bg-slate-50 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300 pb-3">
                    <div>
                      <span className="text-xs font-black uppercase text-blue-700 tracking-wider">
                        PROPOSIÇÃO LEGISLATIVA EM APRECIAÇÃO
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                        {selectedItem.type} nº {selectedItem.number}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`px-4 py-1.5 rounded-xl border-2 text-sm font-black uppercase text-center shadow-xs ${
                        individualSummary.result === 'aprovado'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : individualSummary.result === 'rejeitado'
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-amber-500 text-white border-amber-600'
                      }`}>
                        {individualSummary.resultLabel}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[10px] block">Autoria</span>
                      <span className="font-black text-slate-900">{formatAbbreviatedName(selectedItem.author)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[10px] block">Quórum Regimental</span>
                      <span className="font-extrabold text-slate-900">{individualSummary.quorumLabel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[10px] block">Modalidade de Votação</span>
                      <span className="font-extrabold text-slate-900">{individualSummary.votingTypeLabel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[10px] block">Fase Deliberativa</span>
                      <span className="font-extrabold text-slate-900">
                        {selectedItem.stage ? selectedItem.stage.replace(/_/g, ' ').toUpperCase() : 'DISCUSSÃO E VOTAÇÃO ÚNICA'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-slate-500 font-bold uppercase text-[10px] block mb-0.5">Ementa Oficial:</span>
                    <p className="text-xs sm:text-sm font-serif italic text-slate-800 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                      "{selectedItem.summary}"
                    </p>
                  </div>
                </div>

                {/* Placar Consolidado */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide border-b border-slate-300 pb-1 flex items-center justify-between">
                    <span>PLACAR OFICIAL DA VOTAÇÃO NOMINAL</span>
                    <span className="font-mono text-[11px] text-slate-600">
                      {individualSummary.totalPresent} Vereadores Presentes / {individualSummary.totalCouncillors} Total
                    </span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block">VOTOS A FAVOR (SIM)</span>
                      <span className="text-2xl font-black text-emerald-900">{individualSummary.simCount}</span>
                    </div>

                    <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl">
                      <span className="text-[10px] font-bold text-rose-800 uppercase block">VOTOS CONTRA (NÃO)</span>
                      <span className="text-2xl font-black text-rose-900">{individualSummary.naoCount}</span>
                    </div>

                    <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl">
                      <span className="text-[10px] font-bold text-amber-800 uppercase block">ABSTENÇÕES</span>
                      <span className="text-2xl font-black text-amber-900">{individualSummary.absCount}</span>
                    </div>

                    <div className="p-3 bg-purple-50 border border-purple-300 rounded-xl">
                      <span className="text-[10px] font-bold text-purple-800 uppercase block">PRESIDÊNCIA (NÃO VOTA)</span>
                      <span className="text-2xl font-black text-purple-900">{individualSummary.naoVotaCount}</span>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl col-span-2 sm:col-span-1">
                      <span className="text-[10px] font-bold text-slate-600 uppercase block">AUSENTES</span>
                      <span className="text-2xl font-black text-slate-800">{individualSummary.ausenteCount}</span>
                    </div>
                  </div>
                </div>

                {/* Tabela Completa de Votação Nominal Individual com Ver. / Verª. */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <Vote className="w-4 h-4 text-blue-700 print:hidden" />
                      <span>REGISTRO NOMINAL INDIVIDUALIZADO DE VOTOS</span>
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">
                      Art. Regimento Interno
                    </span>
                  </div>

                  <div className="overflow-hidden border border-slate-300 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-900 text-white font-mono text-[11px]">
                        <tr>
                          <th className="p-2.5 text-center w-12">Nº</th>
                          <th className="p-2.5">Nome Parlamentar (Ver. / Verª.)</th>
                          <th className="p-2.5">Partido</th>
                          <th className="p-2.5">Cargo na Mesa / Casa</th>
                          <th className="p-2.5 text-center w-36">Posição do Voto</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {individualSummary.votes.map((v, idx) => (
                          <tr key={v.councillorId} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                            <td className="p-2.5 text-center font-mono font-bold text-slate-500">
                              {(idx + 1).toString().padStart(2, '0')}
                            </td>
                            <td className="p-2.5">
                              <div className="font-bold text-slate-900">{formatAbbreviatedName(v.parliamentaryName)}</div>
                              <div className="text-[10px] text-slate-500">{v.fullName}</div>
                            </td>
                            <td className="p-2.5 font-bold text-slate-700">
                              {v.party}
                            </td>
                            <td className="p-2.5 text-slate-600 font-semibold">
                              {v.isPresidingPresident ? (
                                <span className="inline-flex items-center gap-1 font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded text-[11px]">
                                  <Crown className="w-3 h-3 text-amber-600" />
                                  Presidência dos Trabalhos
                                </span>
                              ) : (
                                formatAbbreviatedRole(v.role, v.parliamentaryName || v.fullName)
                              )}
                            </td>
                            <td className="p-2.5 text-center">
                              <span className={`inline-flex items-center justify-center px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider border ${
                                v.vote === 'sim'
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                  : v.vote === 'nao'
                                  ? 'bg-rose-100 text-rose-900 border-rose-300'
                                  : v.vote === 'abstencao'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : v.vote === 'nao_vota'
                                  ? 'bg-purple-100 text-purple-900 border-purple-300'
                                  : 'bg-slate-100 text-slate-400 border-slate-300 italic'
                              }`}>
                                {v.vote === 'sim' && 'SIM (A FAVOR)'}
                                {v.vote === 'nao' && 'NÃO (CONTRA)'}
                                {v.vote === 'abstencao' && 'ABSTENÇÃO'}
                                {v.vote === 'nao_vota' && (
                                  <>
                                    <span>NÃO VOTA</span>
                                    <span className="text-[9px] block font-normal ml-1">(Art. Reg.)</span>
                                  </>
                                )}
                                {v.vote === 'ausente' && 'AUSENTE'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Informação Regimental */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        <Crown className="w-4 h-4 text-amber-600" />
                        Regimento Interno:
                      </span>
                      <span>
                        {individualSummary.presidentVoted && individualSummary.presidentVoteReason
                          ? individualSummary.presidentVoteReason
                          : 'O Presidente da Mesa Diretora não manifesta voto nas deliberações plenárias, exceto em matérias com quórum de 2/3, votação secreta ou desempate regimental.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* VIEW 3: CADERNO COMPLETO DOS QUADROS DE VOTAÇÃO NOMINAL EM MASSA */}
            {/* =============================================================== */}
            {viewMode === 'massa' && (
              <div className="mt-6 space-y-8">
                {/* Banner de Controle em Massa */}
                <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg border border-blue-800/80 print:hidden">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Layers className="w-5 h-5 text-emerald-400" />
                      <h3 className="text-sm sm:text-base font-black uppercase text-white">
                        Caderno de Quadros de Votação Nominal em Massa
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300">
                      Visualização completa e unificada de todos os <strong>{items.length} quadros nominais</strong> da Ordem do Dia. Você pode baixar individualmente ou exportar o caderno completo em lote.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleExportBatchPdfDirect(false)}
                      disabled={isGeneratingPdf}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all border border-emerald-400 active:scale-95"
                      title="Baixar todas as matérias em lote em formato PDF A4 Oficial"
                    >
                      <Download className="w-4 h-4" />
                      <span>BAIXAR TODAS EM LOTE (PDF EM MASSA)</span>
                    </button>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 border border-dashed border-slate-300 rounded-xl">
                    Nenhuma matéria incluída na Ordem do Dia para exibição dos quadros.
                  </div>
                ) : (
                  items.map((item, idx) => {
                    const summary = getItemVotingSummary(item, councillors, session.councillorsAttendance, presidingPresidentName);

                    return (
                      <div 
                        key={item.id} 
                        className="border-2 border-slate-300 rounded-2xl p-5 sm:p-6 bg-white shadow-sm space-y-5 print:break-inside-avoid"
                      >
                        {/* Header da Proposição */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-900 pb-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-black text-xs bg-slate-900 text-white px-2.5 py-0.5 rounded-md">
                                MATÉRIA #{idx + 1} DE {items.length}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-500">
                                {item.processNumber ? `Proc. nº ${item.processNumber}` : ''}
                              </span>
                            </div>
                            <h3 className="text-lg sm:text-xl font-black text-slate-900">
                              {item.type} nº {item.number}
                            </h3>
                            <p className="text-xs text-slate-600 font-bold">
                              Autor: {formatAbbreviatedName(item.author)} • Fase: {item.stage ? item.stage.replace(/_/g, ' ').toUpperCase() : 'DISCUSSÃO ÚNICA'}
                            </p>
                          </div>

                          <div className="shrink-0 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleExportIndividualPdfDirect(item)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-black text-xs rounded-xl border border-blue-300 transition-colors flex items-center gap-1.5 cursor-pointer print:hidden shadow-2xs"
                              title={`Exportar PDF Oficial desta matéria (#${idx + 1})`}
                            >
                              <Download className="w-3.5 h-3.5 text-blue-600" />
                              <span>Baixar PDF Deste Quadro</span>
                            </button>

                            <span className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase border shadow-2xs ${
                              summary.result === 'aprovado'
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : summary.result === 'rejeitado'
                                ? 'bg-rose-100 text-rose-900 border-rose-300'
                                : 'bg-amber-100 text-amber-900 border-amber-300'
                            }`}>
                              {summary.resultLabel}
                            </span>
                          </div>
                        </div>

                        {/* Ementa */}
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-serif italic text-slate-800">
                          "{item.summary}"
                        </div>

                        {/* Placar Consolidado */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center text-xs">
                          <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl">
                            <span className="text-[10px] font-bold text-emerald-800 uppercase block">VOTOS A FAVOR (SIM)</span>
                            <span className="text-xl font-black text-emerald-900">{summary.simCount}</span>
                          </div>
                          <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-xl">
                            <span className="text-[10px] font-bold text-rose-800 uppercase block">VOTOS CONTRA (NÃO)</span>
                            <span className="text-xl font-black text-rose-900">{summary.naoCount}</span>
                          </div>
                          <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl">
                            <span className="text-[10px] font-bold text-amber-800 uppercase block">ABSTENÇÕES</span>
                            <span className="text-xl font-black text-amber-900">{summary.absCount}</span>
                          </div>
                          <div className="p-2.5 bg-purple-50 border border-purple-300 rounded-xl">
                            <span className="text-[10px] font-bold text-purple-800 uppercase block">PRESIDÊNCIA (NÃO VOTA)</span>
                            <span className="text-xl font-black text-purple-900">{summary.naoVotaCount}</span>
                          </div>
                          <div className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl col-span-2 sm:col-span-1">
                            <span className="text-[10px] font-bold text-slate-600 uppercase block">AUSENTES</span>
                            <span className="text-xl font-black text-slate-800">{summary.ausenteCount}</span>
                          </div>
                        </div>

                        {/* Tabela Nominal Completa */}
                        <div className="overflow-hidden border border-slate-300 rounded-xl">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-slate-900 text-white font-mono text-[11px]">
                              <tr>
                                <th className="p-2 text-center w-10">Nº</th>
                                <th className="p-2">Nome Parlamentar (Ver. / Verª.)</th>
                                <th className="p-2">Partido</th>
                                <th className="p-2">Cargo na Sessão</th>
                                <th className="p-2 text-center w-36">Posição do Voto</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {summary.votes.map((v, vIdx) => (
                                <tr key={v.councillorId} className={vIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                                  <td className="p-2 text-center font-mono font-bold text-slate-500">
                                    {(vIdx + 1).toString().padStart(2, '0')}
                                  </td>
                                  <td className="p-2">
                                    <div className="font-bold text-slate-900">{v.parliamentaryName}</div>
                                    <div className="text-[10px] text-slate-500">{v.fullName}</div>
                                  </td>
                                  <td className="p-2 font-bold text-slate-700">
                                    {v.party}
                                  </td>
                                  <td className="p-2 text-slate-600 font-semibold">
                                    {v.isPresidingPresident ? (
                                      <span className="inline-flex items-center gap-1 font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded text-[10px]">
                                        <Crown className="w-3 h-3 text-amber-600" />
                                        Presidência dos Trabalhos
                                      </span>
                                    ) : (
                                      v.role
                                    )}
                                  </td>
                                  <td className="p-2 text-center">
                                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider border ${
                                      v.vote === 'sim'
                                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                        : v.vote === 'nao'
                                        ? 'bg-rose-100 text-rose-900 border-rose-300'
                                        : v.vote === 'abstencao'
                                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                                        : v.vote === 'nao_vota'
                                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                                        : 'bg-slate-100 text-slate-400 border-slate-300 italic'
                                    }`}>
                                      {v.vote === 'sim' && 'SIM (A FAVOR)'}
                                      {v.vote === 'nao' && 'NÃO (CONTRA)'}
                                      {v.vote === 'abstencao' && 'ABSTENÇÃO'}
                                      {v.vote === 'nao_vota' && 'NÃO VOTA (PRES.)'}
                                      {v.vote === 'ausente' && 'AUSENTE'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Regimental Note */}
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                          <span className="font-bold text-slate-800">Regimento Interno: </span>
                          {summary.presidentVoteReason || 'O Presidente da Mesa não vota regimentalmente nesta matéria (Art. Regimento Interno).'}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* VIEW 4: MAPA GERAL CONSOLIDADO DE VOTAÇÃO (MATRIZ DE VOTAÇÃO)   */}
            {/* =============================================================== */}
            {viewMode === 'matriz' && (
              <div className="mt-6 space-y-6">
                {/* Banner de Controle do Mapa */}
                <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg border border-indigo-800/80 print:hidden">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Vote className="w-5 h-5 text-indigo-400" />
                      <h3 className="text-sm sm:text-base font-black uppercase text-white">
                        Mapa Geral Consolidado de Votação Nominal
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300">
                      Tabela comparativa matriz: relação nominal de todos os vereadores e seus votos em cada um dos <strong>{votedItems.length} projetos votados</strong> nesta sessão plenária.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleExportMatrixPdf}
                      disabled={isGeneratingPdf || votedItems.length === 0}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all border border-indigo-400 active:scale-95"
                      title="Exportar Mapa Geral Consolidado em formato PDF Paisagem A4 Oficial"
                    >
                      <Download className="w-4 h-4 text-indigo-200" />
                      <span>EXPORTAR MAPA GERAL (PDF PAISAGEM)</span>
                    </button>
                  </div>
                </div>

                {votedItems.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 border border-dashed border-slate-300 rounded-xl">
                    Nenhum projeto votado ou com deliberação concluída nesta sessão.
                  </div>
                ) : (
                  <div className="border border-slate-300 rounded-2xl overflow-hidden shadow-sm bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                        <thead className="bg-slate-900 text-white font-mono text-[11px]">
                          <tr>
                            <th className="p-2.5 text-center w-10 border-r border-slate-800">Nº</th>
                            <th className="p-2.5 min-w-[180px] border-r border-slate-800">Vereador(a) / Nome Civil</th>
                            <th className="p-2.5 text-center w-16 border-r border-slate-800">Part.</th>
                            {votedItems.map((it, pIdx) => {
                              const itSummary = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
                              return (
                                <th key={it.id} className="p-2 text-center border-r border-slate-800 min-w-[110px]">
                                  <div className="font-black text-slate-100">{it.type.substring(0, 3)}. {it.number}</div>
                                  <div className={`text-[10px] uppercase font-bold mt-0.5 ${
                                    itSummary.result === 'aprovado' ? 'text-emerald-400' :
                                    itSummary.result === 'rejeitado' ? 'text-rose-400' : 'text-amber-400'
                                  }`}>
                                    {itSummary.result === 'aprovado' ? 'APROVADO' : itSummary.result === 'rejeitado' ? 'REJEITADO' : 'EM VOTAÇÃO'}
                                  </div>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {councillors.map((c, cIdx) => (
                            <tr key={c.id} className={cIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                              <td className="p-2.5 text-center font-mono font-bold text-slate-500 border-r border-slate-200">
                                {(cIdx + 1).toString().padStart(2, '0')}
                              </td>
                              <td className="p-2.5 border-r border-slate-200">
                                <div className="font-bold text-slate-900">{formatAbbreviatedName(c.parliamentaryName || c.fullName)}</div>
                                <div className="text-[10px] text-slate-500">{c.fullName}</div>
                              </td>
                              <td className="p-2.5 text-center font-bold text-slate-700 border-r border-slate-200">
                                {c.party || '-'}
                              </td>
                              {votedItems.map(it => {
                                const vote = resolveCouncillorVote(it, c, session.councillorsAttendance, presidingPresidentName);
                                return (
                                  <td key={it.id} className="p-2 text-center border-r border-slate-200">
                                    <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${
                                      vote === 'sim'
                                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                        : vote === 'nao'
                                        ? 'bg-rose-100 text-rose-900 border-rose-300'
                                        : vote === 'abstencao'
                                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                                        : vote === 'nao_vota'
                                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                                        : 'bg-slate-100 text-slate-400 border-slate-300 italic'
                                    }`}>
                                      {vote === 'sim' && 'SIM'}
                                      {vote === 'nao' && 'NÃO'}
                                      {vote === 'abstencao' && 'ABST.'}
                                      {vote === 'nao_vota' && 'N/VOTA'}
                                      {vote === 'ausente' && 'AUSENTE'}
                                    </span>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="border-t-2 border-slate-900 text-xs font-bold divide-y divide-slate-200">
                          {/* Linha SIM */}
                          <tr className="bg-emerald-50 text-emerald-900">
                            <td colSpan={3} className="p-2.5 text-right font-black uppercase border-r border-slate-200">
                              Total de Votos a Favor (SIM):
                            </td>
                            {votedItems.map(it => {
                              const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
                              return (
                                <td key={it.id} className="p-2 text-center font-black text-sm border-r border-slate-200">
                                  {itSum.simCount}
                                </td>
                              );
                            })}
                          </tr>

                          {/* Linha NÃO */}
                          <tr className="bg-rose-50 text-rose-900">
                            <td colSpan={3} className="p-2.5 text-right font-black uppercase border-r border-slate-200">
                              Total de Votos Contra (NÃO):
                            </td>
                            {votedItems.map(it => {
                              const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
                              return (
                                <td key={it.id} className="p-2 text-center font-black text-sm border-r border-slate-200">
                                  {itSum.naoCount}
                                </td>
                              );
                            })}
                          </tr>

                          {/* Linha Abstenções / Não Vota */}
                          <tr className="bg-amber-50 text-amber-900">
                            <td colSpan={3} className="p-2.5 text-right font-black uppercase border-r border-slate-200">
                              Abstenções / Não Vota (Presidência):
                            </td>
                            {votedItems.map(it => {
                              const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
                              return (
                                <td key={it.id} className="p-2 text-center font-bold text-xs border-r border-slate-200">
                                  {itSum.absCount} / {itSum.naoVotaCount}
                                </td>
                              );
                            })}
                          </tr>

                          {/* Linha Proclamação Oficial */}
                          <tr className="bg-slate-900 text-white font-black">
                            <td colSpan={3} className="p-3 text-right uppercase border-r border-slate-800">
                              Resultado Oficial Proclamado:
                            </td>
                            {votedItems.map(it => {
                              const itSum = getItemVotingSummary(it, councillors, session.councillorsAttendance, presidingPresidentName);
                              return (
                                <td key={it.id} className="p-3 text-center border-r border-slate-800">
                                  <span className={`px-2 py-1 rounded text-xs uppercase font-black ${
                                    itSum.result === 'aprovado'
                                      ? 'bg-emerald-500 text-slate-950'
                                      : itSum.result === 'rejeitado'
                                      ? 'bg-rose-500 text-white'
                                      : 'bg-amber-500 text-slate-950'
                                  }`}>
                                    {itSum.result === 'aprovado' ? 'APROVADO' : itSum.result === 'rejeitado' ? 'REJEITADO' : 'PENDENTE'}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-800">Nota Regimental: </span>
                        <span>O Presidente da Mesa Diretora não manifesta voto nas deliberações plenárias, exceto em matérias com quórum de 2/3, votação secreta ou desempate regimental.</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleExportMatrixPdf}
                        className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                      >
                        <Download className="w-3.5 h-3.5 text-indigo-200" />
                        <span>Baixar Mapa em PDF</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* OFFICIAL FOOTER, SIGNATURES & OFFICIAL ADDRESS BANNER             */}
            {/* ----------------------------------------------------------------- */}
            <footer className="mt-8 space-y-6 print:break-inside-avoid">
              {/* Signature Blocks */}
              <div className="grid grid-cols-2 gap-8 pt-6 pb-4 text-center">
                <div className="space-y-1">
                  <div className="w-48 sm:w-64 border-b-2 border-slate-800 mx-auto mb-2"></div>
                  <p className="font-black text-xs sm:text-sm text-slate-900 uppercase">
                    {formatAbbreviatedName(session.sessionInfo.substitutedPresidentName || session.sessionInfo.presidentName)}
                  </p>
                  <p className="text-[10px] sm:text-xs text-slate-600 font-bold uppercase">
                    {session.sessionInfo.substitutedPresidentName ? 'Presidente em exercício' : 'Presidente da Câmara Municipal'}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="w-48 sm:w-64 border-b-2 border-slate-800 mx-auto mb-2"></div>
                  <p className="font-black text-xs sm:text-sm text-slate-900 uppercase">
                    {formatAbbreviatedName(session.sessionInfo.substitutedSecretaryName || session.sessionInfo.secretaryName)}
                  </p>
                  <p className="text-[10px] sm:text-xs text-slate-600 font-bold uppercase">
                    {session.sessionInfo.substitutedSecretaryName ? 'Secretário ad hoc' : '1º Secretário da Mesa Diretora'}
                  </p>
                </div>
              </div>

              {/* Official Blue Footer Banner */}
              <div className="bg-[#005b8e] footer-blue-banner text-white px-4 py-3 text-center space-y-1 -mx-6 sm:-mx-10 md:-mx-12 -mb-6 sm:-mb-10 md:-mb-12 print:-mx-0 print:-mb-0 shadow-xs">
                <p className="text-[10px] sm:text-[11px] font-bold leading-tight tracking-tight text-white">
                  Câmara Municipal de Itapuranga - CNPJ: 26.867.267/0001-74 - Av. Dr. Olavo Bilac Marinho - Nº 901 - Centro - Itapuranga -Goiás
                </p>
                <p className="text-[10px] sm:text-[11px] font-medium leading-tight tracking-tight text-sky-100">
                  CEP 76.680-000 - Fone/Fax: 62 3355.1404 / E-mail: camaradevereadoresdeitapuranga@hotmail.com
                </p>
                <p className="text-[10px] sm:text-[11px] font-medium leading-tight tracking-tight text-sky-200">
                  Site Oficial: www.camaraitapuranga.go.gov.br - facebook: www.facebook.com/camaraitapuranga
                </p>
              </div>
            </footer>

          </div>
        </div>

      </div>
    </div>
  );
};
