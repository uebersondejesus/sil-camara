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
  Download,
  Calendar,
  Hash
} from 'lucide-react';
import ExcelJS from 'exceljs';
import confetti from 'canvas-confetti';
import { DocumentProtocol, LegislativeProcess } from '../types';
import { 
  parsePropositionTypeAndAcronym, 
  formatNumberWithDot, 
  buildProcessNumber, 
  formatDateToISO, 
  formatDateToBR 
} from '../utils/acronyms';
import { 
  buildProcessTripartiteNumber, 
  extractCleanNumber 
} from '../utils/legislativeNumbering';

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
  const [typeCol, setTypeCol] = useState<string>(''); // Sigla ou Tipo de Matéria
  const [projectNumCol, setProjectNumCol] = useState<string>(''); // Número do Projeto / Propositura
  const [autuacaoNumCol, setAutuacaoNumCol] = useState<string>(''); // Número da Autuação / Ordem
  const [processNumCol, setProcessNumCol] = useState<string>(''); // Número do Processo (Se já existir)
  const [yearCol, setYearCol] = useState<string>(''); // Ano do Exercício
  const [dateCol, setDateCol] = useState<string>(''); // Data do Projeto
  const [protocolDateCol, setProtocolDateCol] = useState<string>(''); // Data do Protocolo
  const [autuacaoDateCol, setAutuacaoDateCol] = useState<string>(''); // Data de Autuação
  const [authorCol, setAuthorCol] = useState<string>(''); // Autor / Proponente
  const [summaryCol, setSummaryCol] = useState<string>(''); // Ementa / Resumo
  const [statusCol, setStatusCol] = useState<string>(''); // Situação / Status

  // Import options
  const [clearExisting, setClearExisting] = useState<boolean>(true);
  const [createProcesses, setCreateProcesses] = useState<boolean>(true);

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

        // Auto-detect delimiter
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
            if (Object.values(rowData).some(v => v.length > 0)) {
              parsedRows.push(rowData);
            }
          }
        });
      }

      setHeaders(parsedHeaders);
      setRawRows(parsedRows);

      // Intelligent Auto-Matching of Columns
      let matchedType = '';
      let matchedProjNum = '';
      let matchedAutuacao = '';
      let matchedProcess = '';
      let matchedYear = '';
      let matchedDate = '';
      let matchedProtocolDate = '';
      let matchedAutuacaoDate = '';
      let matchedAuthor = '';
      let matchedSummary = '';
      let matchedStatus = '';

      parsedHeaders.forEach(h => {
        const nh = norm(h);

        // Sigla / Tipo
        if (!matchedType && (nh.includes('sigla') || nh.includes('tipo') || nh.includes('materia') || nh.includes('proposicao') || nh.includes('especie'))) {
          matchedType = h;
        }
        // Nº da Autuação
        if (!matchedAutuacao && (nh.includes('autuacao') || nh.includes('ordem') || nh.includes('nº aut') || nh.includes('no aut'))) {
          matchedAutuacao = h;
        }
        // Nº do Projeto / Propositura
        if (!matchedProjNum && (nh.includes('num_projeto') || nh.includes('numero_projeto') || nh.includes('propositura') || nh.includes('n_projeto') || nh.includes('nº proj') || nh.includes('num') || nh.includes('numero') || nh.includes('nº'))) {
          if (!nh.includes('autuacao') && !nh.includes('processo') && !nh.includes('protocolo')) {
            matchedProjNum = h;
          }
        }
        // Nº do Processo
        if (!matchedProcess && (nh.includes('processo') || nh.includes('num_proc') || nh.includes('nº proc'))) {
          matchedProcess = h;
        }
        // Ano
        if (!matchedYear && (nh.includes('ano') || nh.includes('exercicio'))) {
          matchedYear = h;
        }
        // Data do Protocolo
        if (!matchedProtocolDate && (nh.includes('dt_protocolo') || nh.includes('data_protocolo') || nh.includes('entrada'))) {
          matchedProtocolDate = h;
        }
        // Data de Autuação
        if (!matchedAutuacaoDate && (nh.includes('dt_autuacao') || nh.includes('data_autuacao'))) {
          matchedAutuacaoDate = h;
        }
        // Data do Projeto / Documento
        if (!matchedDate && (nh.includes('data') || nh.includes('dt') || nh.includes('apresentacao'))) {
          if (!nh.includes('protocolo') && !nh.includes('autuacao')) {
            matchedDate = h;
          }
        }
        // Autor
        if (!matchedAuthor && (nh.includes('autor') || nh.includes('proponente') || nh.includes('requerente') || nh.includes('origem') || nh.includes('vereador'))) {
          matchedAuthor = h;
        }
        // Ementa
        if (!matchedSummary && (nh.includes('ementa') || nh.includes('resumo') || nh.includes('assunto') || nh.includes('objeto') || nh.includes('descricao'))) {
          matchedSummary = h;
        }
        // Status / Situação
        if (!matchedStatus && (nh.includes('status') || nh.includes('situacao') || nh.includes('fase') || nh.includes('tramitacao'))) {
          matchedStatus = h;
        }
      });

      setTypeCol(matchedType);
      setProjectNumCol(matchedProjNum);
      setAutuacaoNumCol(matchedAutuacao);
      setProcessNumCol(matchedProcess);
      setYearCol(matchedYear);
      setDateCol(matchedDate);
      setProtocolDateCol(matchedProtocolDate);
      setAutuacaoDateCol(matchedAutuacaoDate);
      setAuthorCol(matchedAuthor);
      setSummaryCol(matchedSummary);
      setStatusCol(matchedStatus);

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
      { header: 'Sigla', key: 'sigla', width: 10 },
      { header: 'Número do Projeto', key: 'num_projeto', width: 18 },
      { header: 'Número da Autuação', key: 'num_autuacao', width: 18 },
      { header: 'Ano', key: 'ano', width: 10 },
      { header: 'Data do Projeto', key: 'dt_projeto', width: 14 },
      { header: 'Data do Protocolo', key: 'dt_protocolo', width: 14 },
      { header: 'Data de Autuação', key: 'dt_autuacao', width: 14 },
      { header: 'Autor / Proponente', key: 'autor', width: 30 },
      { header: 'Ementa Completa', key: 'ementa', width: 50 },
      { header: 'Situação', key: 'status', width: 18 },
    ];

    sheet.addRow({
      sigla: 'PL',
      num_projeto: '2880',
      num_autuacao: '2180',
      ano: '2020',
      dt_projeto: '15/05/2020',
      dt_protocolo: '15/05/2020',
      dt_autuacao: '18/05/2020',
      autor: 'Prefeito Municipal',
      ementa: 'Dispõe sobre a reestruturação dos serviços de iluminação pública no município.',
      status: 'Autuado'
    });

    sheet.addRow({
      sigla: 'PLC',
      num_projeto: '005',
      num_autuacao: '012',
      ano: '2026',
      dt_projeto: '01/02/2026',
      dt_protocolo: '01/02/2026',
      dt_autuacao: '03/02/2026',
      autor: 'Vereador Toninho de Oliveira',
      ementa: 'Altera dispositivos do Código Tributário do Município de Itapuranga.',
      status: 'Em Comissão'
    });

    sheet.addRow({
      sigla: 'REQ',
      num_projeto: '042',
      num_autuacao: '088',
      ano: '2026',
      dt_projeto: '10/03/2026',
      dt_protocolo: '10/03/2026',
      dt_autuacao: '10/03/2026',
      autor: 'Vereadora Professora Lucinha',
      ementa: 'Solicita recapeamento asfáltico e operação tapa-buracos na Avenida Bernardo Sayão.',
      status: 'Autuado'
    });

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E293B' } };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Modelo_Importacao_Completo_Itapuranga.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (rawRows.length === 0) return;

    const importedProtocols: DocumentProtocol[] = [];
    const importedProcesses: LegislativeProcess[] = [];

    const nowStr = new Date().toISOString();

    // Contadores independentes por ano e por tipo de matéria
    const projectCounters: Record<string, number> = {};
    const autuacaoCounters: Record<number, number> = {};

    rawRows.forEach((row, idx) => {
      // 1. Sigla & Tipo
      const rawType = typeCol && row[typeCol] ? row[typeCol] : 'PL';
      const { fullName: docType, acronym } = parsePropositionTypeAndAcronym(rawType);

      // 2. Números & Ano
      const rawProjectNum = projectNumCol && row[projectNumCol] ? row[projectNumCol] : '';
      const rawAutuacaoNum = autuacaoNumCol && row[autuacaoNumCol] ? row[autuacaoNumCol] : '';
      const rawProcessNum = processNumCol && row[processNumCol] ? row[processNumCol] : '';
      
      // Extrair ano do campo de ano, ou das datas, ou do próprio número se houver barra
      let yearVal = yearCol && row[yearCol] ? row[yearCol].replace(/\D/g, '') : '';
      if (!yearVal && rawProjectNum && String(rawProjectNum).includes('/')) {
        const parts = String(rawProjectNum).split('/');
        if (parts[1] && parts[1].length === 4) yearVal = parts[1];
      }
      if (!yearVal) yearVal = new Date().getFullYear().toString();

      const numYear = parseInt(yearVal, 10) || new Date().getFullYear();

      // Sequenciamento de Autuação (n.processo)
      const cleanAutuacao = extractCleanNumber(rawAutuacaoNum);
      let finalAutuacaoStr = '';
      if (cleanAutuacao > 0) {
        finalAutuacaoStr = formatNumberWithDot(cleanAutuacao);
      } else {
        autuacaoCounters[numYear] = (autuacaoCounters[numYear] || 0) + 1;
        finalAutuacaoStr = String(autuacaoCounters[numYear]).padStart(3, '0');
      }

      // Sequenciamento único por Tipo de Matéria (n.projeto)
      const typeKey = `${numYear}_${acronym}`;
      const cleanProject = extractCleanNumber(rawProjectNum);
      let finalProjectStr = '';
      if (cleanProject > 0) {
        finalProjectStr = formatNumberWithDot(cleanProject);
      } else {
        projectCounters[typeKey] = (projectCounters[typeKey] || 0) + 1;
        finalProjectStr = String(projectCounters[typeKey]).padStart(3, '0');
      }

      // Modelo Oficial Tripartite: (n.processo/n.projeto/ano)
      // Exemplo: 2.180/2.880/2020 ou 15/34/2026
      const generatedProcessNum = buildProcessTripartiteNumber(
        finalAutuacaoStr, 
        finalProjectStr, 
        numYear
      );

      // 3. Datas
      const rawPropDate = dateCol && row[dateCol] ? row[dateCol] : new Date().toISOString().split('T')[0];
      const rawProtDate = protocolDateCol && row[protocolDateCol] ? row[protocolDateCol] : rawPropDate;
      const rawAutDate = autuacaoDateCol && row[autuacaoDateCol] ? row[autuacaoDateCol] : rawProtDate;

      const propositionDateISO = formatDateToISO(rawPropDate);
      const protocolDateISO = formatDateToISO(rawProtDate);
      const autuacaoDateISO = formatDateToISO(rawAutDate);

      // 4. Outros Campos
      const docAuthor = authorCol && row[authorCol] ? row[authorCol] : 'Gabinete Parlamentar';
      const docSummary = summaryCol && row[summaryCol] ? row[summaryCol] : 'Sem ementa cadastrada.';
      const rawStatus = statusCol && row[statusCol] ? row[statusCol] : 'autuado';

      const seqProtNum = String(100 + idx + 1).padStart(5, '0');
      const protocolNumber = `PROT-${numYear}/${seqProtNum}`;
      const protId = `prot_imp_${Date.now()}_${idx}`;

      const isAutuado = norm(rawStatus).includes('autuad') || norm(rawStatus).includes('tramit') || norm(rawStatus).includes('aprovad') || createProcesses;

      let processId: string | undefined = undefined;

      if (createProcesses || isAutuado) {
        processId = `proc_imp_${Date.now()}_${idx}`;

        const procObj: LegislativeProcess = {
          id: processId,
          processNumber: generatedProcessNum,
          category: 'processo_legislativo',
          protocolId: protId,
          protocolNumber: protocolNumber,
          propositionType: docType,
          acronym: acronym,
          propositionNumber: `${acronym} nº ${finalProjectStr}/${numYear}`,
          projectNumber: finalProjectStr,
          autuacaoNumber: finalAutuacaoStr,
          year: numYear,
          author: docAuthor,
          summary: docSummary,
          urgency: 'normal',
          commission: 'Comissão de Constituição, Justiça e Redação (CCJR)',
          status: 'autuado',
          protocolDate: formatDateToBR(protocolDateISO),
          autuacaoDate: formatDateToBR(autuacaoDateISO),
          propositionDate: formatDateToBR(propositionDateISO),
          createdAt: nowStr,
          updatedAt: nowStr,
          coverSheetNotes: `Matéria importada via Excel. Projeto Nº ${finalProjectStr}, Autuação Nº ${finalAutuacaoStr || 'N/A'}.`,
          tramitacoes: [
            {
              id: `tram_imp_${idx}_1`,
              date: autuacaoDateISO,
              time: '10:00',
              origin: 'Protocolo Geral',
              destination: 'Comissão de Constituição, Justiça e Redação',
              action: 'Autuação do Processo e Registro do Projeto',
              despacho: `Processo autuado sob Nº ${generatedProcessNum}. Matéria ${acronym} - ${docType} cadastrada com sucesso.`,
              responsible: 'Secretaria Geral e Redação Legislativa'
            }
          ]
        };

        importedProcesses.push(procObj);
      }

      const protObj: DocumentProtocol = {
        id: protId,
        protocolNumber: protocolNumber,
        date: protocolDateISO,
        time: '10:00',
        originType: docAuthor.toLowerCase().includes('prefeito') || docAuthor.toLowerCase().includes('executivo') ? 'Poder Executivo' : 'Poder Legislativo',
        authorName: docAuthor,
        documentType: docType,
        acronym: acronym,
        documentNumber: `${acronym} Nº ${finalProjectStr}/${numYear}`,
        projectNumber: finalProjectStr,
        autuacaoNumber: finalAutuacaoStr,
        protocolDate: formatDateToBR(protocolDateISO),
        autuacaoDate: formatDateToBR(autuacaoDateISO),
        propositionDate: formatDateToBR(propositionDateISO),
        summary: docSummary,
        targetDepartment: 'Secretaria Geral',
        status: isAutuado ? 'autuado' : 'recebido',
        processId: processId,
        processNumber: generatedProcessNum,
        createdAt: nowStr
      };

      importedProtocols.push(protObj);
    });

    onImportData(importedProtocols, importedProcesses, clearExisting);
    
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden my-auto animate-in fade-in duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-wide flex items-center gap-2">
                Importação Inteligente de Matérias (Excel / CSV)
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Reconhecimento automático de Siglas (PL, PLC, PDL, REQ...), Nº de Projeto, Nº de Autuação e Fórmulas de Processo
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
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {/* STEP 1: Upload File */}
          {!file ? (
            <div className="space-y-5">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/40 transition-all rounded-2xl p-8 sm:p-12 text-center cursor-pointer group space-y-4"
              >
                <input
                  type="file"
                  id="excel-file-input"
                  accept=".xlsx, .xls, .csv, .txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="excel-file-input" className="cursor-pointer block space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-base font-extrabold text-slate-800 block">
                      Arraste seu arquivo do Excel (.xlsx, .xls) ou CSV para esta área
                    </span>
                    <span className="text-xs text-slate-500 font-medium mt-1 block">
                      Suporta colunas de Sigla, Nº Projeto, Nº Autuação, Datas, Autores e Ementa
                    </span>
                  </div>
                </label>
              </div>

              {/* Template Help & Download */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-slate-900">Formatação Automática de Processo:</p>
                    <p className="text-slate-600">
                      O sistema combina o <strong>Nº da Autuação</strong> e o <strong>Nº do Projeto</strong> no formato oficial: 
                      <span className="font-mono font-bold text-emerald-900 bg-emerald-100 px-1.5 py-0.5 rounded ml-1">
                        2.180.2.880/2020
                      </span> (Autuação.Projeto/Ano).
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadTemplate}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors shrink-0 flex items-center gap-2 shadow-xs cursor-pointer"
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
                      {rawRows.length} matérias / projetos localizados na planilha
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

              {/* Mapping Controls Grid */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <Table className="w-4 h-4 text-emerald-600" /> Mapeamento de Colunas do Excel
                  </h3>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded">
                    Reconhecimento de Colunas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Sigla / Tipo de Matéria:
                    </label>
                    <select
                      value={typeCol}
                      onChange={(e) => setTypeCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Ignorar (Usar PL por padrão) --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Nº do Projeto / Propositura:
                    </label>
                    <select
                      value={projectNumCol}
                      onChange={(e) => setProjectNumCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Nº da Autuação / Ordem:
                    </label>
                    <select
                      value={autuacaoNumCol}
                      onChange={(e) => setAutuacaoNumCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Ano do Exercício:
                    </label>
                    <select
                      value={yearCol}
                      onChange={(e) => setYearCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna (ou Auto) --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Data do Projeto / Apresentação:
                    </label>
                    <select
                      value={dateCol}
                      onChange={(e) => setDateCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Data do Protocolo:
                    </label>
                    <select
                      value={protocolDateCol}
                      onChange={(e) => setProtocolDateCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna (ou Usar Data Projeto) --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Data de Autuação:
                    </label>
                    <select
                      value={autuacaoDateCol}
                      onChange={(e) => setAutuacaoDateCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Autor / Proponente / Requerente:
                    </label>
                    <select
                      value={authorCol}
                      onChange={(e) => setAuthorCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Nº do Processo (Se Existir):
                    </label>
                    <select
                      value={processNumCol}
                      onChange={(e) => setProcessNumCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Gerar pela Fórmula --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>

                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      Ementa / Resumo / Assunto:
                    </label>
                    <select
                      value={summaryCol}
                      onChange={(e) => setSummaryCol(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Selecionar Coluna --</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Preview Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-slate-800 tracking-wider block">
                    Pré-visualização do Cálculo dos Processos a Serem Criados:
                  </span>
                  <span className="text-[11px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                    Fórmula: Autuação.Projeto/Ano
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto shadow-xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-white font-extrabold sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Sigla</th>
                        <th className="p-2.5">Nº Projeto</th>
                        <th className="p-2.5">Nº Autuação</th>
                        <th className="p-2.5">Processo Gerado</th>
                        <th className="p-2.5">Autor</th>
                        <th className="p-2.5">Ementa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {rawRows.slice(0, 5).map((row, idx) => {
                        const rawType = typeCol && row[typeCol] ? row[typeCol] : 'PL';
                        const { acronym } = parsePropositionTypeAndAcronym(rawType);
                        const projVal = projectNumCol && row[projectNumCol] ? row[projectNumCol] : `${idx + 1}`;
                        const autVal = autuacaoNumCol && row[autuacaoNumCol] ? row[autuacaoNumCol] : '';
                        const yearVal = yearCol && row[yearCol] ? row[yearCol] : '2026';
                        const procVal = processNumCol && row[processNumCol] ? row[processNumCol] : '';

                        const procNumCalculated = buildProcessNumber(
                          autVal,
                          projVal,
                          yearVal,
                          procVal,
                          acronym
                        );

                        return (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 font-bold text-slate-400">{idx + 1}</td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 font-black rounded text-[10px] uppercase">
                                {acronym}
                              </span>
                            </td>
                            <td className="p-2.5 font-mono font-bold text-slate-800">
                              {formatNumberWithDot(projVal)}
                            </td>
                            <td className="p-2.5 font-mono font-bold text-amber-700">
                              {formatNumberWithDot(autVal) || '-'}
                            </td>
                            <td className="p-2.5 font-mono font-black text-emerald-800 bg-emerald-50/60">
                              {procNumCalculated}
                            </td>
                            <td className="p-2.5 font-medium text-slate-700 max-w-[140px] truncate">
                              {authorCol && row[authorCol] ? row[authorCol] : 'Gabinete'}
                            </td>
                            <td className="p-2.5 text-slate-600 font-medium truncate max-w-xs">
                              {summaryCol && row[summaryCol] ? row[summaryCol] : 'Sem ementa'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {rawRows.length > 5 && (
                  <p className="text-[11px] text-slate-500 italic text-center font-medium">
                    ... e mais {rawRows.length - 5} matérias que serão importadas e numeradas com precisão.
                  </p>
                )}
              </div>

              {/* Options */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                <span className="text-xs font-black uppercase text-amber-900 tracking-wider block flex items-center gap-1.5">
                  <Trash2 className="w-4 h-4 text-amber-700" /> Opção de Substituição de Dados
                </span>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearExisting}
                    onChange={(e) => setClearExisting(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 border-amber-400"
                  />
                  <div className="text-xs">
                    <span className="font-extrabold text-amber-950 block">
                      Apagar matérias fictícias / de exemplo anteriores
                    </span>
                    <span className="text-amber-800 font-medium block mt-0.5">
                      Substituirá os registros de amostra pelos dados reais da sua planilha.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer pt-2 border-t border-amber-200/60">
                  <input
                    type="checkbox"
                    checked={createProcesses}
                    onChange={(e) => setCreateProcesses(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 border-amber-400"
                  />
                  <div className="text-xs">
                    <span className="font-extrabold text-amber-950 block">
                      Autuar automaticamente em Processos Legislativos
                    </span>
                    <span className="text-amber-800 font-medium block mt-0.5">
                      Cria simultaneamente os registros de Processos e Tramitação com a numeração no formato oficial.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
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

