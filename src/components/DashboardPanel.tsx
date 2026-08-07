import React from 'react';
import { 
  FileCheck, 
  Briefcase, 
  Calendar, 
  Users, 
  FileText, 
  Sparkles, 
  ArrowRight, 
  Building2, 
  FolderArchive, 
  FileCode, 
  HelpCircle, 
  CheckCircle2, 
  Clock, 
  Layers, 
  BookOpen,
  Scale
} from 'lucide-react';
import { TabType } from './Header';
import { DocumentProtocol, LegislativeProcess, AtaDraft, Councillor } from '../types';
import { ItapurangaLogo } from './ItapurangaLogo';

interface DashboardPanelProps {
  onNavigate: (tab: TabType) => void;
  protocols: DocumentProtocol[];
  processes: LegislativeProcess[];
  library: AtaDraft[];
  councillors: Councillor[];
  chamberName: string;
}

export const DashboardPanel: React.FC<DashboardPanelProps> = ({
  onNavigate,
  protocols,
  processes,
  library,
  councillors,
  chamberName,
}) => {
  const protocolCount = protocols.length;
  const processCount = processes.length;
  const inCommissionCount = processes.filter(p => p.status === 'em_comissao').length;
  const readyForPautaCount = processes.filter(p => p.status === 'pronto_para_pauta').length;
  const ataCount = library.length;

  const modules = [
    {
      id: 'protocol' as TabType,
      title: 'Módulo Protocolo de Documentos',
      subtitle: 'Recebimento, Numeração e Certidão de Entrada',
      description: 'Registre requerimentos, ofícios, indicações, matérias do executivo e petições com geração instantânea de número de protocolo e comprovante.',
      icon: FileCheck,
      color: 'emerald',
      bgGradient: 'from-emerald-50 to-emerald-100/50',
      borderColor: 'border-emerald-200',
      iconColor: 'text-emerald-700',
      badge: `${protocolCount} Protocolos Cadastrados`,
      actionText: 'Acessar Protocolo',
    },
    {
      id: 'process' as TabType,
      title: 'Módulo Autuação & Tramitação',
      subtitle: 'Abertura de Processos e Histórico de Movimentações',
      description: 'Transforme protocolos em Processos Legislativos ou Administrativos com capa formal, distribuição de pareceres e acompanhamento cronológico.',
      icon: Briefcase,
      color: 'amber',
      bgGradient: 'from-amber-50 to-amber-100/50',
      borderColor: 'border-amber-200',
      iconColor: 'text-amber-700',
      badge: `${processCount} Processos em Andamento`,
      actionText: 'Acessar Autuação',
    },
    {
      id: 'generator' as TabType,
      title: 'Módulo Pauta da Sessão',
      subtitle: 'Organização do Expediente e Ordem do Dia',
      description: 'Monte a pauta da próxima Sessão Ordinária ou Extraordinária, selecione proposições autuadas e estruture o Pequeno e Grande Expediente.',
      icon: Calendar,
      color: 'blue',
      bgGradient: 'from-blue-50 to-blue-100/50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-700',
      badge: `${readyForPautaCount} Prontos para Pauta`,
      actionText: 'Montar Pauta da Sessão',
    },
    {
      id: 'process' as TabType,
      title: 'Comissões Permanentes',
      subtitle: 'Distribuição, Parecer de Comissões e Relatorias',
      description: 'Gerencie a CCJR, Comissão de Finanças e demais órgãos técnicos. Acompanhe relatórios, votações internas e emissão de pareceres regimentais.',
      icon: Scale,
      color: 'purple',
      bgGradient: 'from-purple-50 to-purple-100/50',
      borderColor: 'border-purple-200',
      iconColor: 'text-purple-700',
      badge: `${inCommissionCount} Matérias em Comissão`,
      actionText: 'Gerenciar Comissões',
    },
    {
      id: 'editor' as TabType,
      title: 'Módulo Sessão Plenária',
      subtitle: 'Acompanhamento do Plenário e Registro dos Trabalhos',
      description: 'Acompanhe as votações em tempo real, presenciais e relatorias, visualize a ata em edição contínua com formatação jurídica perfeita.',
      icon: Layers,
      color: 'indigo',
      bgGradient: 'from-indigo-50 to-indigo-100/50',
      borderColor: 'border-indigo-200',
      iconColor: 'text-indigo-700',
      badge: 'Visualizador & Editor Ativo',
      actionText: 'Abrir Painel da Sessão',
    },
    {
      id: 'generator' as TabType,
      title: 'Módulo Gerador de ATA com IA',
      subtitle: 'Redação Automatizada via Gemini com Rigor Regimental',
      description: 'Insira resumos das falas e votações ou o áudio/pauta e deixe a IA redigir a ata em conformidade total com o Regimento Interno.',
      icon: Sparkles,
      color: 'sky',
      bgGradient: 'from-sky-50 to-blue-100/60',
      borderColor: 'border-sky-300',
      iconColor: 'text-sky-700',
      badge: 'Inteligência Artificial Gemini',
      actionText: 'Iniciar Gerador de Ata',
      highlight: true
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl shadow-xl p-6 sm:p-10 text-white relative overflow-hidden border border-slate-700">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent)] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3.5 py-1.5 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-400" />
                {chamberName}
              </span>
              <span className="px-3.5 py-1.5 bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Sistema Integrado Legislativo
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Painel Geral de Módulos Legislativos
            </h1>
            
            <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed">
              Acesse rapidamente todas as etapas do fluxo legislativo municipal: do protocolo inicial da proposição, autuação e tramitação em comissões até a condução da Sessão Plenária e geração final da Ata Oficial com IA.
            </p>
          </div>

          {/* Official Chamber Coat of Arms Badge */}
          <div className="shrink-0 p-3 bg-white/10 rounded-2xl border border-white/20 shadow-xl backdrop-blur-md self-center md:self-auto">
            <ItapurangaLogo className="w-24 h-24 sm:w-28 sm:h-28" />
          </div>
        </div>

        {/* Quick Stats Summary */}
        <div className="mt-8 pt-8 border-t border-slate-700/80 grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <p className="text-xs sm:text-sm text-slate-300 uppercase font-bold tracking-wider">Protocolos no Sistema</p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{protocolCount}</p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <p className="text-xs sm:text-sm text-slate-300 uppercase font-bold tracking-wider">Processos Autuados</p>
            <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">{processCount}</p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <p className="text-xs sm:text-sm text-slate-300 uppercase font-bold tracking-wider">Em Análise Técnica</p>
            <p className="text-2xl sm:text-3xl font-black text-purple-400 mt-1">{inCommissionCount}</p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <p className="text-xs sm:text-sm text-slate-300 uppercase font-bold tracking-wider">Atas Arquivadas</p>
            <p className="text-2xl sm:text-3xl font-black text-blue-400 mt-1">{ataCount}</p>
          </div>
        </div>
      </div>

      {/* Primary Modules Grid */}
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-blue-600" />
            Módulos Principais do Sistema
          </h2>
          <span className="text-sm text-slate-600 font-medium">
            Selecione o módulo desejado para operar
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {modules.map((mod, index) => {
            const Icon = mod.icon;
            return (
              <div
                key={index}
                onClick={() => onNavigate(mod.id)}
                className={`group relative bg-white rounded-2xl border ${
                  mod.highlight ? 'border-blue-500 ring-2 ring-blue-500/30 shadow-lg' : 'border-slate-200/90 shadow-sm'
                } hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between cursor-pointer overflow-hidden`}
              >
                {/* Highlight Tag if present */}
                {mod.highlight && (
                  <div className="absolute top-0 right-0 bg-blue-600 text-white font-extrabold text-xs uppercase tracking-wider px-3.5 py-1 rounded-bl-xl shadow-md flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Recomendado
                  </div>
                )}

                <div>
                  {/* Top Row: Icon + Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${mod.bgGradient} border ${mod.borderColor} shadow-sm`}>
                      <Icon className={`w-7 h-7 ${mod.iconColor}`} />
                    </div>

                    <span className="px-3 py-1.5 bg-slate-100 text-slate-800 border border-slate-200 rounded-full text-xs font-extrabold">
                      {mod.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-slate-500 mt-1 uppercase tracking-wider">
                    {mod.subtitle}
                  </p>

                  <p className="text-sm text-slate-600 mt-3.5 leading-relaxed font-normal">
                    {mod.description}
                  </p>
                </div>

                {/* Footer Action Link */}
                <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-blue-600 group-hover:text-blue-700">
                  <span>{mod.actionText}</span>
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Auxiliary Modules & Management */}
      <div className="pt-6 border-t border-slate-200">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-slate-700" />
          Módulos Auxiliares e Registros Institucionais
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            onClick={() => onNavigate('councillors')}
            className="p-5 bg-white border border-slate-200/90 rounded-2xl hover:border-slate-300 hover:shadow-lg transition-all text-left flex items-start gap-4 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600">Vereadores</h4>
              <p className="text-xs text-slate-500 mt-1">{councillors.length} Parlamentares Cadastrados</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('template')}
            className="p-5 bg-white border border-slate-200/90 rounded-2xl hover:border-slate-300 hover:shadow-lg transition-all text-left flex items-start gap-4 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
              <FileCode className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600">Modelo Padrão de Ata</h4>
              <p className="text-xs text-slate-500 mt-1">Cláusulas e Redação Regimental</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('library')}
            className="p-5 bg-white border border-slate-200/90 rounded-2xl hover:border-slate-300 hover:shadow-lg transition-all text-left flex items-start gap-4 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
              <FolderArchive className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600">Biblioteca de Atas</h4>
              <p className="text-xs text-slate-500 mt-1">{library.length} Atas Lavradas & Salvas</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('help')}
            className="p-5 bg-white border border-slate-200/90 rounded-2xl hover:border-slate-300 hover:shadow-lg transition-all text-left flex items-start gap-4 group cursor-pointer"
          >
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600">Diretrizes & Guia</h4>
              <p className="text-xs text-slate-500 mt-1">Instruções de Uso e Regimento</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
