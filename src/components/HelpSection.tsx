import React from 'react';
import { HelpCircle, BookOpen, CheckCircle2, ShieldAlert, FileText, Scale } from 'lucide-react';

export const HelpSection: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-slate-800">
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-200 shrink-0">
            <Scale className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              Diretrizes de Redação Oficial de Atas Plenárias
            </h2>
            <p className="text-xs text-slate-500">
              Manual e Regras Regimentais aplicadas pelo Redator Oficial com IA Gemini na Câmara Municipal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Rule 1 */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-1.5">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" /> 1. Tom Estritamente Formal e Jurídico
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              O texto da Ata possui validade pública e fé de ofício. Deve ser redigido em linguagem solene, impessoal e precisa, sem gírias, expressões informais ou opiniões subjetivas.
            </p>
          </div>

          {/* Rule 2 */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-1.5">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" /> 2. Fidelidade ao Modelo de Referência
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              A estrutura do documento segue rigorosamente o Modelo Padrão aprovado pela Mesa Diretora da Câmara Municipal, contendo Abertura, Expediente, Ordem do Dia, Grande Expediente, Encerramento e Assinaturas.
            </p>
          </div>

          {/* Rule 3 */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-1.5">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" /> 3. Registro Preciso das Votações
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Para cada matéria da Ordem do Dia (Projetos de Lei, Requerimentos, Moções), a Ata deve indicar a autoria, a ementa resumida, o resultado da votação (Aprovado, Rejeitado, Pedido de Vista) e os votos contrários ou abstenções nominais, se houver.
            </p>
          </div>

          {/* Rule 4 */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-1.5">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" /> 4. Resumo das Falas (2 a 4 linhas)
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              No Grande Expediente e nas Explicações Pessoais, o pronunciamento de cada vereador que fez uso da palavra é sintetizado de forma neutra e sucinta em <strong>exatamente 2 a 4 linhas</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-sm">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-600" /> Exemplo de Resumo Impessoal de Pronunciamento
        </h3>

        <div className="bg-slate-50 border border-slate-200 rounded p-4 font-serif text-xs leading-relaxed text-slate-800 space-y-2">
          <p className="italic">
            "O Vereador Alexandre Neto usou da palavra para destacar a relevância da aprovação do Projeto de Lei nº 018/2026, ressaltando que os recursos destinados ao transporte e reformas escolares trarão melhorias diretas aos estudantes itapuranguenses. Em seguida, cobrou do Executivo agilidade nas obras do setor rural e solicitou a manutenção da iluminação pública."
          </p>
          <p className="text-[10px] text-blue-700 font-sans font-bold">
            ✓ Cumpre o requisito de 3 linhas, tom neutro/impessoal e termos formais legislativos.
          </p>
        </div>
      </div>
    </div>
  );
};
