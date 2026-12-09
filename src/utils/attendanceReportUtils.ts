import { jsPDF } from 'jspdf';
import { PlenarySession } from '../data/plenaryData';
import { Councillor } from '../types';
import { getSystemLogoDataUrl } from './systemLogo';
import { 
  formatAbbreviatedName, 
  formatAbbreviatedRole, 
  formatDisplayNameWithPrefix,
  getCouncillorPrefix 
} from './councillorFormatters';
import { 
  getPresidingPresidentName, 
  formatBrazilianDate 
} from './votingReportUtils';
import { getCouncillorIdentityKey } from './councillorUnification';

export interface SessionAttendanceItem {
  id: string;
  orderIndex: number;
  parliamentaryName: string;
  fullName: string;
  party: string;
  role: string;
  status: 'presente' | 'ausente_injustificado' | 'ausente_justificado';
  justifiedReason?: string;
  arrivalTime?: string;
  isPresidingPresident: boolean;
}

export interface SessionAttendanceSummary {
  sessionTitle: string;
  sessionNumber: string | number;
  sessionType: string;
  formattedDate: string;
  rawDate: string;
  startTime: string;
  endTime: string;
  isClosed: boolean;
  totalCouncillors: number;
  presentCount: number;
  absentCount: number;
  justifiedCount: number;
  attendanceRate: number;
  hasOpeningQuorum: boolean;
  presidingPresidentName: string;
  secretaryName: string;
  vicePresidentName?: string;
  items: SessionAttendanceItem[];
}

/**
 * Normaliza e consolida o resumo de presença de uma sessão plenária
 */
export function getSessionAttendanceSummary(
  session: PlenarySession,
  councillors: Councillor[]
): SessionAttendanceSummary {
  const sessionInfo = session.sessionInfo;
  const presidingPresidentName = getPresidingPresidentName(sessionInfo);
  const secretaryName = sessionInfo.secretaryName || 'Antônio Avelino da Silva Neto';
  const vicePresidentName = sessionInfo.vicePresidentName;

  const rawAttendance = session.councillorsAttendance || [];
  
  // Unifica a lista garantindo todos os 11 vereadores de Itapuranga
  const items: SessionAttendanceItem[] = councillors.map((c, index) => {
    const cKey = getCouncillorIdentityKey(c);
    const att = rawAttendance.find(a => 
      a.id === c.id || 
      getCouncillorIdentityKey(a) === cKey || 
      a.fullName === c.fullName || 
      a.parliamentaryName === c.parliamentaryName
    );
    const status = att ? att.status : 'presente';
    const isPres = c.fullName === presidingPresidentName || c.parliamentaryName === presidingPresidentName || c.role === 'Presidente';

    return {
      id: c.id,
      orderIndex: index + 1,
      parliamentaryName: c.parliamentaryName || c.fullName,
      fullName: c.fullName || c.parliamentaryName,
      party: c.party || 'UNIÃO',
      role: c.role || 'Vereador',
      status: (status === 'ausente_justificado' || status === 'ausente_injustificado') ? status : 'presente',
      justifiedReason: att?.justifiedReason,
      arrivalTime: att?.arrivalTime || sessionInfo.startTime || '19:00',
      isPresidingPresident: isPres,
    };
  });

  const totalCouncillors = items.length || 11;
  const presentCount = items.filter(i => i.status === 'presente').length;
  const justifiedCount = items.filter(i => i.status === 'ausente_justificado').length;
  const absentCount = items.filter(i => i.status === 'ausente_injustificado').length;
  const attendanceRate = totalCouncillors > 0 ? Math.round((presentCount / totalCouncillors) * 100) : 0;
  const hasOpeningQuorum = presentCount >= 6; // maioria absoluta de 11 é 6

  const sessionType = sessionInfo.sessionType || 'Sessão Ordinária';
  const sessionNum = sessionInfo.sessionNumber || '01';
  const formattedDate = formatBrazilianDate(sessionInfo.date);

  const sessionTitle = `${sessionNum}ª ${sessionType.toUpperCase()} — ${formattedDate}`;

  return {
    sessionTitle,
    sessionNumber: sessionNum,
    sessionType,
    formattedDate,
    rawDate: sessionInfo.date,
    startTime: sessionInfo.startTime || '19:00',
    endTime: session.actualEndTime || sessionInfo.endTime || '21:30',
    isClosed: session.status === 'concluida',
    totalCouncillors,
    presentCount,
    absentCount,
    justifiedCount,
    attendanceRate,
    hasOpeningQuorum,
    presidingPresidentName,
    secretaryName,
    vicePresidentName,
    items,
  };
}

/**
 * Gera e realiza o download do PDF Oficial da Lista de Presença em formato A4
 */
export function exportSessionAttendancePdf(
  session: PlenarySession,
  councillors: Councillor[],
  chamberName: string = 'CÂMARA MUNICIPAL DE ITAPURANGA'
): void {
  const summary = getSessionAttendanceSummary(session, councillors);
  
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const marginX = 14;
  const contentWidth = pageWidth - (marginX * 2); // 182mm

  // 1. Logotipo Oficial
  try {
    const logoData = getSystemLogoDataUrl();
    const imgFormat = logoData.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
    doc.addImage(logoData, imgFormat, marginX, 10, 20, 20);
  } catch (e) {
    console.warn('Erro ao inserir logo no PDF de presença:', e);
  }

  // 2. Cabeçalho Institucional
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(chamberName, marginX + 24, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('ESTADO DE GOIÁS — PODER LEGISLATIVO MUNICIPAL', marginX + 24, 21);
  doc.text('SISTEMA ELETRÔNICO DE APOIO PLENÁRIO — REGISTRO OFICIAL DE QUÓRUM', marginX + 24, 26);

  // Linha divisória superior
  doc.setDrawColor(30, 41, 59); // slate-800
  doc.setLineWidth(0.6);
  doc.line(marginX, 33, marginX + contentWidth, 33);

  // 3. Título do Documento
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('LISTA OFICIAL DE PRESENÇA E VERIFICAÇÃO DE QUÓRUM', marginX, 40);

  // 4. Box de Identificação da Sessão
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, 43, contentWidth, 23, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`Sessão: ${summary.sessionNumber}ª ${summary.sessionType}`, marginX + 4, 48);
  doc.text(`Data: ${summary.formattedDate}`, marginX + 75, 48);
  doc.text(`Horário: ${summary.startTime}h às ${summary.endTime}h`, marginX + 130, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Presidente em Exercício: ${summary.presidingPresidentName}`, marginX + 4, 54);
  doc.text(`1º Secretário da Mesa: ${summary.secretaryName}`, marginX + 90, 54);

  const statusLabel = summary.isClosed ? 'SESSÃO CONCLUÍDA E ENCERRADA' : 'SESSÃO EM ANDAMENTO';
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(summary.isClosed ? 16 : 30, summary.isClosed ? 120 : 64, summary.isClosed ? 60 : 175);
  doc.text(`Status Regimental: ${statusLabel}`, marginX + 4, 61);

  // 5. Box de Síntese de Quórum Regimental
  doc.setFillColor(summary.hasOpeningQuorum ? 240 : 254, summary.hasOpeningQuorum ? 253 : 242, summary.hasOpeningQuorum ? 244 : 242);
  doc.setDrawColor(summary.hasOpeningQuorum ? 187 : 254, summary.hasOpeningQuorum ? 247 : 202, summary.hasOpeningQuorum ? 208 : 202);
  doc.roundedRect(marginX, 68, contentWidth, 11, 1.5, 1.5, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(summary.hasOpeningQuorum ? 21 : 153, summary.hasOpeningQuorum ? 128 : 27, summary.hasOpeningQuorum ? 61 : 27);
  doc.text(
    `QUÓRUM REGIMENTAL: ${summary.presentCount} PRESENTES (${summary.attendanceRate}%)  |  ${summary.absentCount} AUSENTE(S)  |  ${summary.justifiedCount} JUSTIFICADA(S)  |  TOTAL: ${summary.totalCouncillors} VEREADORES`,
    marginX + 4,
    74.5
  );

  // 6. Cabeçalho da Tabela de Presença
  let curY = 83;
  doc.setFillColor(226, 232, 240); // slate-200
  doc.rect(marginX, curY, contentWidth, 7, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('Nº', marginX + 2, curY + 4.8);
  doc.text('PARLAMENTAR / NOME COMPLETO', marginX + 11, curY + 4.8);
  doc.text('PARTIDO', marginX + 85, curY + 4.8);
  doc.text('CARGO NA SESSÃO', marginX + 104, curY + 4.8);
  doc.text('SITUAÇÃO', marginX + 138, curY + 4.8);
  doc.text('ASSINATURA / RUBRICA', marginX + 160, curY + 4.8);

  curY += 7;

  // 7. Linhas dos Vereadores
  doc.setFont('helvetica', 'normal');
  summary.items.forEach((item, index) => {
    const isEven = index % 2 === 0;
    if (isEven) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, curY, contentWidth, 9.5, 'F');
    }

    // Linha inferior suave
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(marginX, curY + 9.5, marginX + contentWidth, curY + 9.5);

    // Número
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(String(item.orderIndex).padStart(2, '0'), marginX + 2, curY + 6);

    // Nome
    const isPres = item.isPresidingPresident;
    const prefixName = formatAbbreviatedName(item.parliamentaryName);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(prefixName, marginX + 11, curY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    const splitFullName = doc.splitTextToSize(item.fullName, 70);
    doc.text(splitFullName[0] || '', marginX + 11, curY + 8);

    // Partido
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(item.party, marginX + 85, curY + 6);

    // Cargo na Sessão
    const roleText = isPres ? 'Presidência' : formatAbbreviatedRole(item.role, item.parliamentaryName);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(roleText, marginX + 104, curY + 6);

    // Situação
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    if (item.status === 'presente') {
      doc.setTextColor(16, 120, 60); // verde
      doc.text('PRESENTE', marginX + 138, curY + 6);
    } else if (item.status === 'ausente_justificado') {
      doc.setTextColor(180, 100, 20); // âmbar
      doc.text('JUSTIFICADO', marginX + 138, curY + 6);
    } else {
      doc.setTextColor(200, 30, 30); // vermelho
      doc.text('AUSENTE', marginX + 138, curY + 6);
    }

    // Linha para Assinatura / Rubrica
    doc.setDrawColor(180, 190, 205);
    doc.setLineWidth(0.3);
    doc.line(marginX + 158, curY + 6.5, marginX + contentWidth - 2, curY + 6.5);

    curY += 9.5;
  });

  // 8. Seção de Justificativas Regimentais (se houver)
  const justifiedList = summary.items.filter(i => i.status === 'ausente_justificado');
  if (justifiedList.length > 0) {
    curY += 3;
    doc.setFillColor(254, 243, 199); // amber-100
    doc.setDrawColor(245, 158, 11); // amber-500
    doc.roundedRect(marginX, curY, contentWidth, 12, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(146, 64, 14);
    doc.text('JUSTIFICATIVAS DE AUSÊNCIA REGIMENTAL:', marginX + 3, curY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    const justNotes = justifiedList.map(j => `${j.parliamentaryName}: ${j.justifiedReason || 'Atestado médico ou representação oficial devidamente protocolado'}`).join('; ');
    const splitNotes = doc.splitTextToSize(justNotes, contentWidth - 6);
    doc.text(splitNotes, marginX + 3, curY + 8.5);

    curY += 14;
  } else {
    curY += 4;
  }

  // 9. Termo de Fé Pública e Encerramento
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const faithText = 'Certificamos para todos os fins regimentais e efeitos de direito que a presente Lista de Presença reflete com exatidão o comparecimento dos membros do Poder Legislativo na presente Sessão Plenária, servindo como documento oficial para abertura dos trabalhos, cômputo de quórum de deliberação e anexo formal da respectiva Ata.';
  const splitFaith = doc.splitTextToSize(faithText, contentWidth);
  doc.text(splitFaith, marginX, curY);

  curY += (splitFaith.length * 3.8) + 12;

  // 10. Campos Formais de Assinatura da Mesa Diretora
  const colWidth = (contentWidth - 10) / 2;
  const leftX = marginX + 5;
  const rightX = marginX + colWidth + 10;

  // Linha Presidente
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.4);
  doc.line(leftX, curY, leftX + colWidth - 10, curY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(summary.presidingPresidentName, leftX + ((colWidth - 10) / 2), curY + 4, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Presidente da Mesa Diretora', leftX + ((colWidth - 10) / 2), curY + 8, { align: 'center' });

  // Linha 1º Secretário
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.4);
  doc.line(rightX, curY, rightX + colWidth - 10, curY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(summary.secretaryName, rightX + ((colWidth - 10) / 2), curY + 4, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('1º Secretário da Mesa Diretora', rightX + ((colWidth - 10) / 2), curY + 8, { align: 'center' });

  // 11. Rodapé Oficial
  const footerY = 286;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(marginX, footerY - 3, marginX + contentWidth, footerY - 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  const now = new Date();
  const generationStamp = `Documento emitido digitalmente em ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')} | Sistema Plenário Eletrônico — Câmara de Itapuranga/GO`;
  doc.text(generationStamp, marginX, footerY);
  doc.text('Página 1 de 1', marginX + contentWidth, footerY, { align: 'right' });

  // Nome do arquivo para download
  const cleanDate = (summary.rawDate || '').replace(/[^0-9]/g, '-');
  const safeSessionNum = String(summary.sessionNumber).padStart(2, '0');
  const fileName = `Lista_Presenca_Sessao_${safeSessionNum}_Itapuranga_${cleanDate || 'Oficial'}.pdf`;

  doc.save(fileName);
}

/**
 * Gera texto formatado da Lista de Presença para copiar para a área de transferência
 */
export function generateAttendancePlainText(
  session: PlenarySession,
  councillors: Councillor[],
  chamberName: string = 'Câmara Municipal de Itapuranga'
): string {
  const s = getSessionAttendanceSummary(session, councillors);

  const lines: string[] = [
    `=============================================================`,
    `${chamberName.toUpperCase()} — ESTADO DE GOIÁS`,
    `LISTA OFICIAL DE PRESENÇA E VERIFICAÇÃO DE QUÓRUM REGIMENTAL`,
    `=============================================================`,
    ``,
    `SESSÃO: ${s.sessionNumber}ª ${s.sessionType.toUpperCase()}`,
    `DATA: ${s.formattedDate} | HORÁRIO: ${s.startTime}h às ${s.endTime}h`,
    `PRESIDENTE: ${s.presidingPresidentName}`,
    `1º SECRETÁRIO: ${s.secretaryName}`,
    `STATUS: ${s.isClosed ? 'SESSÃO CONCLUÍDA E ENCERRADA' : 'SESSÃO EM ANDAMENTO'}`,
    ``,
    `-------------------------------------------------------------`,
    `QUÓRUM: ${s.presentCount} PRESENTES (${s.attendanceRate}%) | ${s.absentCount} AUSENTE(S) | TOTAL: ${s.totalCouncillors}`,
    `SITUAÇÃO REGIMENTAL: ${s.hasOpeningQuorum ? 'MAIORIA ABSOLUTA ATINGIDA' : 'SEM QUÓRUM'}`,
    `-------------------------------------------------------------`,
    ``,
    `RELAÇÃO NOMINAL DOS SENHORES VEREADORES:`,
  ];

  s.items.forEach(item => {
    const statusText = item.status === 'presente' 
      ? '[ PRESENTE ]' 
      : item.status === 'ausente_justificado' 
      ? '[ AUSÊNCIA JUSTIFICADA ]' 
      : '[ AUSENTE ]';
    const num = String(item.orderIndex).padStart(2, '0');
    lines.push(`${num}. ${formatAbbreviatedName(item.parliamentaryName)} (${item.party}) - ${item.role} ---> ${statusText}`);
  });

  lines.push(``);
  lines.push(`Certificamos a exatidão das presenças registradas nesta Sessão Plenária.`);
  lines.push(``);
  lines.push(`____________________________________________`);
  lines.push(`${s.presidingPresidentName} - Presidente`);
  lines.push(``);
  lines.push(`____________________________________________`);
  lines.push(`${s.secretaryName} - 1º Secretário`);
  lines.push(``);
  lines.push(`Emitido pelo Sistema Eletrônico da Câmara Municipal de Itapuranga.`);

  return lines.join('\n');
}
