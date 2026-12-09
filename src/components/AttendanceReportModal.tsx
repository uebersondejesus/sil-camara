import React, { useState, useMemo, useRef } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ShieldCheck, 
  FileText, 
  Calendar, 
  Clock, 
  User, 
  Building2,
  Lock,
  Layers,
  Sparkles
} from 'lucide-react';
import { PlenarySession } from '../data/plenaryData';
import { Councillor } from '../types';
import { ItapurangaLogo } from './ItapurangaLogo';
import { 
  getSessionAttendanceSummary, 
  exportSessionAttendancePdf, 
  generateAttendancePlainText 
} from '../utils/attendanceReportUtils';
import { formatAbbreviatedName, formatAbbreviatedRole } from '../utils/councillorFormatters';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';

interface AttendanceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: PlenarySession;
  councillors: Councillor[];
  chamberName?: string;
}

export const AttendanceReportModal: React.FC<AttendanceReportModalProps> = ({
  isOpen,
  onClose,
  session,
  councillors,
  chamberName = 'Câmara Municipal de Itapuranga'
}) => {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const printAreaRef = useRef<HTMLDivElement>(null);

  const summary = useMemo(() => {
    return getSessionAttendanceSummary(session, councillors);
  }, [session, councillors]);

  if (!isOpen) return null;

  const handleExportPdf = () => {
    try {
      setIsExporting(true);
      exportSessionAttendancePdf(session, councillors, chamberName);
    } catch (e) {
      console.error('Erro ao gerar PDF de presença:', e);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    try {
      const text = generateAttendancePlainText(session, councillors, chamberName);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Erro ao copiar texto:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 print:p-0 print:bg-white print:static animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:border-none print:shadow-none print:bg-white">
        
        {/* Modal Top Bar - Hidden in Print */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-700/80 flex items-center justify-between gap-4 print:hidden shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-inner shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded text-[10px] font-black uppercase tracking-wider">
                  Documento Oficial Regimental
                </span>
                {summary.isClosed ? (
                  <span className="px-2 py-0.5 bg-slate-800 text-amber-300 border border-amber-500/30 rounded text-[10px] font-black uppercase flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-400" />
                    Sessão Concluída
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded text-[10px] font-black uppercase">
                    Sessão em Andamento
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-tight mt-0.5">
                Lista Oficial de Presença da Sessão Plenária
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 border border-emerald-400/50"
              title="Baixar Lista de Presença em formato PDF para arquivamento ou envio"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span className="hidden sm:inline">Baixar PDF</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              title="Imprimir folha de presença"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              title="Copiar texto formatado da lista"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
              <span className="hidden sm:inline">{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer ml-1"
              title="Fechar janela"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/60 print:p-0 print:bg-white print:overflow-visible">
          
          {/* Institutional Document Container (Styled as White Sheet of Paper) */}
          <div 
            ref={printAreaRef}
            className="bg-white text-slate-900 rounded-2xl shadow-xl p-6 sm:p-10 border border-slate-200 max-w-3xl mx-auto space-y-6 print:shadow-none print:border-none print:p-0 print:rounded-none"
          >
            {/* Header with Coat of Arms */}
            <div className="flex items-center gap-4 sm:gap-6 border-b-2 border-slate-800 pb-5">
              <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                <ItapurangaLogo className="w-16 h-16 object-contain" />
              </div>
              <div className="flex-1">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 uppercase">
                  {chamberName}
                </h1>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Estado de Goiás — Poder Legislativo Municipal
                </p>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mt-0.5">
                  Sistema Eletrônico de Apoio Plenário — Folha Oficial de Quórum
                </p>
              </div>
            </div>

            {/* Document Title & Session Info Box */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <h2 className="text-sm sm:text-base font-black uppercase text-slate-900 tracking-tight">
                  Lista Oficial de Presença e Verificação de Quórum
                </h2>
                <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
                  {summary.formattedDate}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Sessão Plenária</span>
                  <strong className="text-slate-800 font-bold">{summary.sessionNumber}ª {summary.sessionType}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Horário Registrado</span>
                  <span className="text-slate-700 font-semibold">{summary.startTime}h às {summary.endTime}h</span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Status da Sessão</span>
                  <span className={`font-bold uppercase ${summary.isClosed ? 'text-emerald-700' : 'text-blue-700'}`}>
                    {summary.isClosed ? 'Sessão Concluída' : 'Em Andamento'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Presidência em Exercício</span>
                  <span className="text-slate-800 font-bold">{summary.presidingPresidentName}</span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">1º Secretário</span>
                  <span className="text-slate-800 font-bold">{summary.secretaryName}</span>
                </div>
              </div>
            </div>

            {/* Quorum Summary Banner */}
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
              summary.hasOpeningQuorum
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 ${
                  summary.hasOpeningQuorum ? 'bg-emerald-600' : 'bg-rose-600'
                }`}>
                  {summary.hasOpeningQuorum ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-extrabold uppercase text-xs sm:text-sm">
                    {summary.hasOpeningQuorum ? 'Quórum Regimental Confirmado (Maioria Absoluta)' : 'Sem Quórum Suficiente'}
                  </h4>
                  <p className="font-medium opacity-90 mt-0.5">
                    Registrados <strong>{summary.presentCount} parlamentares presentes</strong> de 11 membros ({summary.attendanceRate}% de assiduidade).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                <span className="px-2.5 py-1 bg-white rounded border border-emerald-300 text-emerald-800">
                  {summary.presentCount} Presentes
                </span>
                <span className="px-2.5 py-1 bg-white rounded border border-slate-300 text-slate-700">
                  {summary.absentCount + summary.justifiedCount} Ausentes
                </span>
              </div>
            </div>

            {/* Attendance Roster Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-black text-[11px] border-b border-slate-200">
                    <th className="py-2.5 px-3 text-center w-10">Nº</th>
                    <th className="py-2.5 px-3">Vereador(a) / Nome Parlamentar</th>
                    <th className="py-2.5 px-2 text-center w-20">Partido</th>
                    <th className="py-2.5 px-3 text-left w-32">Cargo</th>
                    <th className="py-2.5 px-3 text-center w-28">Situação</th>
                    <th className="py-2.5 px-3 text-center w-36">Rubrica / Assinatura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.items.map((item) => {
                    const isPresent = item.status === 'presente';
                    const isJustified = item.status === 'ausente_justificado';

                    return (
                      <tr 
                        key={item.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isPresent ? 'bg-white' : isJustified ? 'bg-amber-50/20' : 'bg-rose-50/20'
                        }`}
                      >
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                          {String(item.orderIndex).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-extrabold text-slate-900 block">
                            {formatAbbreviatedName(item.parliamentaryName)}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium block">
                            {item.fullName}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center font-bold text-slate-700">
                          {item.party}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 text-[11px] font-medium">
                          {item.isPresidingPresident ? 'Presidência' : formatAbbreviatedRole(item.role, item.parliamentaryName)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {isPresent ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Presente
                            </span>
                          ) : isJustified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
                              <AlertCircle className="w-3 h-3 text-amber-600" />
                              Justificada
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-300">
                              <XCircle className="w-3 h-3 text-rose-600" />
                              Ausente
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="border-b border-slate-300 w-28 mx-auto h-4"></div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Justifications section if any */}
            {summary.justifiedCount > 0 && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                <span className="font-extrabold uppercase text-amber-900 block text-[11px]">
                  Justificativas Regimentais de Ausência:
                </span>
                <p className="text-amber-800 font-medium leading-relaxed">
                  {summary.items
                    .filter(i => i.status === 'ausente_justificado')
                    .map(i => `${i.parliamentaryName}: ${i.justifiedReason || 'Atestado médico ou representação oficial devidamente protocolado'}`)
                    .join('; ')}
                </p>
              </div>
            )}

            {/* Term of Public Faith */}
            <div className="pt-2 text-[11px] text-slate-500 italic leading-relaxed border-t border-slate-200">
              Certificamos para todos os fins regimentais e efeitos de direito que a presente Lista de Presença reflete com exatidão o comparecimento dos membros do Poder Legislativo na presente Sessão Plenária, servindo como documento oficial para abertura dos trabalhos, cômputo de quórum de deliberação e anexo formal da respectiva Ata.
            </div>

            {/* Formal Signature Lines */}
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center">
              <div className="space-y-1">
                <div className="border-b border-slate-400 w-48 sm:w-60 mx-auto"></div>
                <strong className="block text-xs font-black text-slate-800 pt-1">
                  {summary.presidingPresidentName}
                </strong>
                <span className="block text-[11px] text-slate-500 font-medium">
                  Presidente da Mesa Diretora
                </span>
              </div>

              <div className="space-y-1">
                <div className="border-b border-slate-400 w-48 sm:w-60 mx-auto"></div>
                <strong className="block text-xs font-black text-slate-800 pt-1">
                  {summary.secretaryName}
                </strong>
                <span className="block text-[11px] text-slate-500 font-medium">
                  1º Secretário da Mesa Diretora
                </span>
              </div>
            </div>

            {/* Document Footer */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-400">
              <span>Sistema Plenário Eletrônico — Câmara Municipal de Itapuranga / GO</span>
              <span>Emissão Oficial Regimental</span>
            </div>

          </div>
        </div>

        {/* Modal Bottom Action Dock */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            <span className="text-slate-300 font-bold">Arquivo PDF Oficial (A4):</span> Pronto para download com brasão de alta resolução, marcas regimentais e validação da Mesa.
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Fechar
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2 border border-emerald-400/50"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>Exportar Lista em PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
