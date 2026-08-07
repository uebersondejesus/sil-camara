import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Sparkles, 
  Trash2, 
  ArrowRight,
  FileText,
  Table,
  HelpCircle,
  Download
} from 'lucide-react';
import ExcelJS from 'exceljs';
import confetti from 'canvas-confetti';
import { DocumentProtocol, LegislativeProcess } from '../types';

interface ExcelImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportData: (
    importedProtocols: DocumentProtocol[], 
    importedProcesses: LegislativeProcess[], 
    clearExisting: boolean
  ) => void;
  chamberName: string;
}

export const ExcelImporterModal: React.FC<ExcelImporterModalProps> = ({
  isOpen,
  onClose,
  onImportData,
  chamberName
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Parsed Raw Rows
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);

  // Column Mapping State
  const [typeCol, setTypeCol] = useState<string>('');
  const [numberCol, setNumberCol] = useState<string>('');
  const [dateCol, setDateCol] = useState<string>('');
  const [authorCol, setAuthorCol] = useState<string>('');
  const [summaryCol, setSummaryCol] = useState<string>('');
  const [statusCol, setStatusCol] = useState<string>('');

  // Import options
  const [clearExisting, setClearExisting] = useState<boolean>(true); // Default to clearing fake items as requested
  const [createProcesses, setCreateProcesses] = useState<boolean>(true); // Create legislative processes automatically

  if (!isOpen) return null;

  // Helper to normalize strings for header matching
  const norm = (str: string) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  // Handle File Selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    await processFile(selectedFile);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;
    await processFile(droppedFile);
  };

  const processFile = async (f: File) => {
    setFile(f);
    setLoading(true);
    setError(null);

    try {
      let parsedHeaders: string[] = [];
      let parsedRows: Record<string, string>[] = [];

      const fileName = f.name.toLowerCase();

      if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
        // Parse CSV/TSV
        const text = await f.text();
        const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
        
        if (lines.length === 0) {
          throw new Error('O arquivo CSV está vazio.');
        }

        // Auto-detect delimiter (comma, semicolon, or tab)
        const firstLine = lines[0];
        let delimiter = ',';
        if (firstLine.includes(';')) delimiter = ';';
        else if (firstLine.includes('\t')) delimiter = '\t';

        const rawHeaderRow = lines[0].split(delimiter).map(h => h.replace(/^["']|["']$/g, '').trim());
        parsedHeaders = rawHeaderRow;

        for (let i = 1; i < lines.length; i++) {
          const cells = lines[i].split(delimiter).map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cells.some(c => c.length > 0)) {
            const rowObj: Record<string, string> = {};
            rawHeaderRow.forEach((h, idx) => {
              rowObj[h] = cells[idx] || '';
            });
            parsedRows.push(rowObj);
          }
        }
      } else {
        // Parse Excel (.xlsx, .xls) with ExcelJS
        const buffer = await f.arrayBuffer();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);

        const worksheet = workbook.worksheets[0];
        if (!worksheet) {
          throw new Error('Nenhuma planilha encontrada dentro do arquivo Excel.');
        }

        worksheet.eachRow((row, rowNumber) => {
          const rowValues = row.values as any[];
          // ExcelJS row.values is 1-indexed
          const cleanValues = (rowValues || []).slice(1).map(val => {
            if (val === null || val === undefined) return '';
            if (typeof val === 'object') {
              if (val.result !== undefined) return String(val.result);
              if (val.text !== undefined) return String(val.text);
              if (val.richText) return val.richText.map((rt: any) => rt.text).join('');
            }
            return String(val);
          });

          if (rowNumber === 1) {
            parsedHeaders = cleanValues.map(h => h.trim());
          } else {
            const rowData: Record<string, string> = {};
            cleanValues.forEach((val, idx) => {
              const header = parsedHeaders[idx] || `Coluna_${idx + 1}`;
              rowData[header] = val ? String(val).trim() : '';
            });
            // Only add if at least one cell has content
            if (Object.values(rowData).some(v => v.length > 0)) {
              parsedRows.push(rowData);
            }
          }
        });
      }

      setHeaders(parsedHeaders);
      setRawRows(parsedRows);

      // Smart Column Auto-Matching
      parsedHeaders.forEach(h => {
        const nh = norm(h);
        if (!typeCol && (nh.includes('tipo') || nh.includes('materia') || nh.includes('proposicao') || nh.includes('especie'))) {
          setTypeCol(h);
        }
        if (!numberCol && (nh.includes('num') || nh.includes('numero') || nh.includes('nº') || nh.includes('no.'))) {
          setNumberCol(h);
        }
        if (!dateCol && (nh.includes('data') || nh.includes('dt') || nh.includes('entrada') || nh.includes('protocolo'))) {
          setDateCol(h);
        }
        if (!authorCol && (nh.includes('autor') || nh.includes('requerente') || nh.includes('origem') || nh.includes('vereador'))) {
          setAuthorCol(h);
        }
        if (!summaryCol && (nh.includes('ementa') || nh.includes('resumo') || nh.includes('assunto') || nh.includes('objeto') || nh.includes('descricao'))) {
          setSummaryCol(h);
        }
        if (!statusCol && (nh.includes('status') || nh.includes('situacao') || nh.includes('fase') || nh.includes('tramitacao'))) {
          setStatusCol(h);
        }
      });

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao processar o arquivo. Verifique se o formato é válido.');
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  // Generate Sample Downloadable Spreadsheet Pattern
  const handleDownloadTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Matérias Para Importação');

    sheet.columns = [
      { header: 'Tipo de Projeto', key: 'tipo', width: 20 },
      { header: 'Número', key: 'numero', width: 12 },
      { header: 'Data', key: 'data', width: 14 },
      { header: 'Autores', key: 'autores', width: 30 },
      { header: 'Ementa Completa', key: 'ementa', width: 50 },
      { header: 'Status', key: 'status', width: 18 },
    ];

    sheet.addRow({
      tipo: 'Projeto de Lei',
      numero: '001/2026',
      data: new Date().toLocaleDateString('pt-BR'),
      autores: 'Vereador Toninho de Oliveira',
      ementa: 'Dispõe sobre a instituição do Programa Municipal de Apoio aos Produtores Rurais de Itapuranga.',
      status: 'Aguardando Autuação'
    });

    sheet.addRow({
      tipo: 'Requerimento',
      numero: '015/2026',
      data: new Date().toLocaleDateString('pt-BR'),
      autores: 'Vereadora Professora Lucinha',
      ementa: 'Solicita a reforma e manutenção emergencial da praça central e parquinho infantil.',
      status: 'Autuado'
    });

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E293B' } };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Modelo_Importacao_Materias_Itapuranga.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (rawRows.length === 0) return;

    const importedProtocols: DocumentProtocol[] = [];
    const importedProcesses: LegislativeProcess[] = [];

    const nowStr = new Date().toISOString();

    rawRows.forEach((row, idx) => {
      const docType = (typeCol && row[typeCol]) ? row[typeCol] : 'Projeto de Lei';
      const docNum = (numberCol && row[numberCol]) ? row[numberCol] : `${idx + 1}/2026`;
      const docAuthor = (authorCol && row[authorCol]) ? row[authorCol] : 'Gabinete Parlamentar';
      const docSummary = (summaryCol && row[summaryCol]) ? row[summaryCol] : 'Sem ementa cadastrada.';
      const rawDate = (dateCol && row[dateCol]) ? row[dateCol] : new Date().toISOString().split('T')[0];
      const rawStatus = (statusCol && row[statusCol]) ? row[statusCol] : 'recebido';

      // Normalize date to YYYY-MM-DD
      let formattedDate = new Date().toISOString().split('T')[0];
      if (rawDate) {
        if (rawDate.includes('/')) {
          const parts = rawDate.split('/');
          if (parts.length === 3) {
            const day = parts[0].padStart(2, '0');
            const month = parts[1].padStart(2, '0');
            let year = parts[2];
            if (year.length === 2) year = `20${year}`;
            formattedDate = `${year}-${month}-${day}`;
          }
        } else if (rawDate.includes('-')) {
          formattedDate = rawDate;
        }
      }

      const seqProtNum = String(100 + idx + 1).padStart(5, '0');
      const protocolNumber = `PROT-2026/${seqProtNum}`;
      const protId = `prot_imp_${Date.now()}_${idx}`;

      // Check if status implies autuado or process created
      const isAutuado = norm(rawStatus).includes('autuad') || norm(rawStatus).includes('tramit') || norm(rawStatus).includes('aprovad');
      
      let processId: string | undefined = undefined;
      let processNumber: string | undefined = undefined;

      if (createProcesses || isAutuado) {
        processNumber = docNum.toUpperCase().includes('PL') || docNum.toUpperCase().includes('PROJETO') 
          ? docNum 
          : `${docType.substring(0, 2).toUpperCase()}-${docNum}`;
        processId = `proc_imp_${Date.now()}_${idx}`;

        const procObj: LegislativeProcess = {
          id: processId,
          processNumber: processNumber,
          category: 'processo_legislativo',
          protocolId: protId,
          protocolNumber: protocolNumber,
          propositionType: docType as any,
          propositionNumber: docNum,
          year: 2026,
          author: docAuthor,
          summary: docSummary,
          urgency: 'normal',
          commission: 'Comissão de Constituição, Justiça e Redação (CCJR)',
          status: isAutuado ? 'em_comissao' : 'recebido',
          createdAt: nowStr,
          updatedAt: nowStr,
          coverSheetNotes: `Importado via Planilha Excel em ${new Date().toLocaleDateString('pt-BR')}`,
          tramitacoes: [
            {
              id: `tram_imp_${idx}_1`,
              date: formattedDate,
              time: '10:00',
              origin: 'Importação de Dados',
              destination: 'Protocolo e Redação',
              action: 'Cadastro e Importação via Planilha',
              despacho: `Matéria cadastrada via importação de arquivo Excel em ${new Date().toLocaleDateString('pt-BR')}.`,
              responsible: 'Mesa Diretora / Secretaria Geral'
            }
          ]
        };

        importedProcesses.push(procObj);
      }

      const protObj: DocumentProtocol = {
        id: protId,
        protocolNumber: protocolNumber,
        date: formattedDate,
        time: '10:00',
        originType: docAuthor.toLowerCase().includes('prefeito') || docAuthor.toLowerCase().includes('executivo') ? 'Poder Executivo' : 'Poder Legislativo',
        authorName: docAuthor,
        documentType: docType as any,
        documentNumber: docNum,
        summary: docSummary,
        targetDepartment: 'Secretaria Geral',
        status: isAutuado ? 'autuado' : 'recebido',
        processId: processId,
        processNumber: processNumber,
        createdAt: nowStr
      };

      importedProtocols.push(protObj);
    });

    onImportData(importedProtocols, importedProcesses, clearExisting);
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden my-auto animate-in fade-in duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-wide">
                Importar Matérias via Planilha (Excel / CSV)
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Cadastre dezenas de projetos, requerimentos e ementas instantaneamente no sistema da {chamberName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* STEP 1: Upload File */}
          {!file ? (
            <div className="space-y-5">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 transition-all rounded-2xl p-8 sm:p-12 text-center cursor-pointer group space-y-4"
              >
                <input
                  type="file"
                  id="excel-file-input"
                  accept=".xlsx, .xls, .csv, .txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="excel-file-input" className="cursor-pointer block space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-base font-extrabold text-slate-800 block">
                      Arraste seu arquivo do Excel (.xlsx, .xls) ou CSV para cá
                    </span>
                    <span className="text-xs text-slate-500 font-medium mt-1 block">
                      ou clique aqui para selecionar o arquivo do seu computador
                    </span>
                  </div>
                </label>
              </div>

              {/* Template Help & Download */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-700 space-y-0.5">
                    <p className="font-bold text-slate-900">Precisa de um modelo pronto?</p>
                    <p>Sua planilha pode conter colunas como: <strong>Tipo, Número, Data, Autores, Ementa</strong>.</p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadTemplate}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shrink-0 flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Baixar Modelo Exemplo (.xlsx)
                </button>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          ) : (
            /* STEP 2: Configure Mappings & Preview */
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                  <div>
                    <p className="text-sm font-black text-emerald-900">{file.name}</p>
                    <p className="text-xs font-semibold text-emerald-700">
                      {rawRows.length} matérias / registros detectados na planilha
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { setFile(null); setRawRows([]); setHeaders([]); }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline font-bold cursor-pointer"
                >
                  Trocar Arquivo
                </button>
              </div>

              {/* Mapping Controls */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-3">
                <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                  <Table className="w-4 h-4 text-blue-600" /> Mapeamento de Colunas da Planilha
                </h3>
                <p className="text-xs text-slate-600">
                  Relacione os campos do sistema com os nomes das colunas encontradas no seu arquivo do Excel:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Tipo de Projeto / Matéria:
                    </label>
                    <select
                      value={typeCol}
                      onChange={(e) => setTypeCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Número do Projeto / Documento:
                    </label>
                    <select
                      value={numberCol}
                      onChange={(e) => setNumberCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Data do Cadastro / Entrada:
                    </label>
                    <select
                      value={dateCol}
                      onChange={(e) => setDateCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Autor / Autores / Requerente:
                    </label>
                    <select
                      value={authorCol}
                      onChange={(e) => setAuthorCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Ementa / Resumo / Objeto:
                    </label>
                    <select
                      value={summaryCol}
                      onChange={(e) => setSummaryCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Data Preview Table */}
              <div className="space-y-2">
                <span className="text-xs font-black uppercase text-slate-800 tracking-wider block">
                  Pré-visualização das Primeiras Matérias a Serem Importadas:
                </span>
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 font-extrabold text-slate-700 sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Tipo</th>
                        <th className="p-2.5">Número</th>
                        <th className="p-2.5">Autor</th>
                        <th className="p-2.5">Ementa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rawRows.slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2.5 font-bold text-slate-500">{idx + 1}</td>
                          <td className="p-2.5 font-bold text-blue-700">{typeCol && row[typeCol] ? row[typeCol] : 'Projeto de Lei'}</td>
                          <td className="p-2.5 font-mono">{numberCol && row[numberCol] ? row[numberCol] : `${idx + 1}/2026`}</td>
                          <td className="p-2.5 font-medium">{authorCol && row[authorCol] ? row[authorCol] : 'Gabinete'}</td>
                          <td className="p-2.5 text-slate-700 font-medium truncate max-w-xs">
                            {summaryCol && row[summaryCol] ? row[summaryCol] : 'Sem ementa'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {rawRows.length > 5 && (
                  <p className="text-[11px] text-slate-500 italic text-center">
                    ... e mais {rawRows.length - 5} matérias na planilha.
                  </p>
                )}
              </div>

              {/* Import Options (Clear Fictitious Items as requested) */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                <span className="text-xs font-black uppercase text-amber-900 tracking-wider block flex items-center gap-1.5">
                  <Trash2 className="w-4 h-4 text-amber-700" /> Opção de Limpeza de Dados
                </span>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearExisting}
                    onChange={(e) => setClearExisting(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-amber-400"
                  />
                  <div className="text-xs">
                    <span className="font-extrabold text-amber-950 block">
                      Apagar todas as matérias fictícias / de exemplo anteriores
                    </span>
                    <span className="text-amber-800 font-medium block mt-0.5">
                      Substituirá os registros fictícios cadastrados inicialmente pelos dados reais da sua planilha.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer pt-1 border-t border-amber-200/60">
                  <input
                    type="checkbox"
                    checked={createProcesses}
                    onChange={(e) => setCreateProcesses(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-amber-400"
                  />
                  <div className="text-xs">
                    <span className="font-extrabold text-amber-950 block">
                      Autuar automaticamente em Processos Legislativos
                    </span>
                    <span className="text-amber-800 font-medium block mt-0.5">
                      Cria simultaneamente os registros no módulo de Processos & Tramitação para cada matéria.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs uppercase rounded-xl transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          {file && rawRows.length > 0 && (
            <button
              onClick={handleConfirmImport}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Confirmar Importação de {rawRows.length} Matérias
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
