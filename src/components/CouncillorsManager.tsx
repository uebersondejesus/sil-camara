import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  RotateCcw, 
  Sparkles, 
  UserCheck, 
  Edit2, 
  Save,
  Key,
  ShieldCheck,
  ShieldAlert,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Smartphone,
  Fingerprint,
  FileBadge,
  Printer,
  Copy,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Share2,
  Mail,
  Phone,
  Award,
  Calendar,
  TrendingUp,
  ExternalLink,
  Download
} from 'lucide-react';
import { Councillor, LegislativeRole } from '../types';
import { DEFAULT_COUNCILLORS } from '../data/defaults';
import { ItapurangaLogo } from './ItapurangaLogo';
import { unifyAndDeduplicateCouncillors, getCouncillorIdentityKey } from '../utils/councillorUnification';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';
import { getAttendanceStats } from '../data/itapurangaAttendanceData';

interface CouncillorsManagerProps {
  councillors: Councillor[];
  onUpdateCouncillors: (councillors: Councillor[]) => void;
}

export const CouncillorsManager: React.FC<CouncillorsManagerProps> = ({
  councillors,
  onUpdateCouncillors,
}) => {
  const [list, setList] = useState<Councillor[]>(() => unifyAndDeduplicateCouncillors(councillors));
  const [activeSubTab, setActiveSubTab] = useState<'cadastros' | 'acessos' | 'assiduidade'>('cadastros');
  const [attendanceYear, setAttendanceYear] = useState<'all' | '2026' | '2025'>('all');
  const [editingCouncillor, setEditingCouncillor] = useState<Councillor | null>(null);
  const [unificationNotice, setUnificationNotice] = useState<string | null>(null);

  // Sync list if councillors prop changes
  useEffect(() => {
    const unified = unifyAndDeduplicateCouncillors(councillors);
    setList(unified);
  }, [councillors]);

  // New Councillor Form
  const [newFullName, setNewFullName] = useState('');
  const [newParliamentaryName, setNewParliamentaryName] = useState('');
  const [newParty, setNewParty] = useState('');
  const [newRole, setNewRole] = useState<LegislativeRole>('Vereador');
  const [newMatricula, setNewMatricula] = useState('');
  const [newPin, setNewPin] = useState('');

  // Text Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [rawTextImport, setRawTextImport] = useState('');

  // Access Card Modal State
  const [selectedCardCouncillor, setSelectedCardCouncillor] = useState<Councillor | null>(null);
  const [showPins, setShowPins] = useState<Record<string, boolean>>({});
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  const handleSave = (updated: Councillor[]) => {
    const unified = unifyAndDeduplicateCouncillors(updated);
    setList(unified);
    onUpdateCouncillors(unified);
  };

  const handleUnifyAll = () => {
    const unified = unifyAndDeduplicateCouncillors(list);
    handleSave(unified);
    setUnificationNotice(`✓ ${unified.length} vereadores unificados conforme o cadastro oficial! Todas as duplicidades foram eliminadas.`);
    setTimeout(() => setUnificationNotice(null), 5000);
  };

  const handleSaveEditedCouncillor = () => {
    if (!editingCouncillor || !editingCouncillor.fullName || !editingCouncillor.parliamentaryName) return;

    const targetRole = editingCouncillor.role;
    const updated = list.map((c) => {
      if (c.role === targetRole && targetRole !== 'Vereador' && c.id !== editingCouncillor.id) {
        return { ...c, role: 'Vereador' as LegislativeRole };
      }
      if (c.id === editingCouncillor.id) {
        return {
          ...editingCouncillor,
          party: (editingCouncillor.party || 'SEM PARTIDO').toUpperCase(),
          accessPin: editingCouncillor.accessPin || '1234',
        };
      }
      return c;
    });

    handleSave(updated);
    setEditingCouncillor(null);
    setUnificationNotice('Cadastro do vereador atualizado e unificado com sucesso!');
    setTimeout(() => setUnificationNotice(null), 4000);
  };

  const handleAdd = () => {
    if (!newFullName || !newParliamentaryName) return;
    
    // Verifica se já existe parlamentar correspondente para evitar duplicatas
    const tempCheck: Partial<Councillor> = {
      fullName: newFullName,
      parliamentaryName: newParliamentaryName,
      matricula: newMatricula
    };
    const key = getCouncillorIdentityKey(tempCheck);
    const existingIndex = list.findIndex(c => getCouncillorIdentityKey(c) === key);

    if (existingIndex >= 0) {
      if (confirm(`Já existe um cadastro para "${list[existingIndex].fullName}". Deseja atualizar o cadastro existente com as novas informações ao invés de duplicar?`)) {
        const updated = [...list];
        updated[existingIndex] = {
          ...updated[existingIndex],
          fullName: newFullName,
          parliamentaryName: newParliamentaryName,
          party: newParty.toUpperCase() || updated[existingIndex].party,
          role: newRole || updated[existingIndex].role,
          matricula: newMatricula || updated[existingIndex].matricula,
          accessPin: newPin || updated[existingIndex].accessPin
        };
        handleSave(updated);
        setNewFullName('');
        setNewParliamentaryName('');
        setNewParty('');
        setNewRole('Vereador');
        setNewMatricula('');
        setNewPin('');
        return;
      }
    }

    const nextIdx = list.length + 1;
    const defaultPin = newPin.trim() || `10${nextIdx < 10 ? '0' + nextIdx : nextIdx}`;
    
    const newC: Councillor = {
      id: `c_${Date.now()}`,
      fullName: newFullName,
      parliamentaryName: newParliamentaryName,
      party: newParty.toUpperCase() || 'SEM PARTIDO',
      role: newRole,
      status: 'presente',
      matricula: newMatricula.trim() || `0${nextIdx}/2026`,
      accessPin: defaultPin,
      accessPassword: `itapuranga${defaultPin}`,
      isBlocked: false,
      biometryRegistered: true
    };
    const updated = [...list, newC];
    handleSave(updated);
    setNewFullName('');
    setNewParliamentaryName('');
    setNewParty('');
    setNewRole('Vereador');
    setNewMatricula('');
    setNewPin('');
  };

  const handleRemove = (id: string) => {
    if (confirm('Tem certeza que deseja remover este parlamentar?')) {
      const updated = list.filter((c) => c.id !== id);
      handleSave(updated);
    }
  };

  const handleRestoreDefault = () => {
    if (confirm('Restaurar a lista e credenciais oficiais de todos os 11 vereadores da Câmara de Itapuranga?')) {
      handleSave(DEFAULT_COUNCILLORS);
    }
  };

  const toggleBlockAccess = (councillorId: string) => {
    const updated = list.map(c => {
      if (c.id === councillorId) {
        return { ...c, isBlocked: !c.isBlocked };
      }
      return c;
    });
    handleSave(updated);
  };

  const toggleShowPin = (councillorId: string) => {
    setShowPins(prev => ({ ...prev, [councillorId]: !prev[councillorId] }));
  };

  const handleCopyCredentialsText = (c: Councillor) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const path = typeof window !== 'undefined' ? window.location.pathname : '';
    const isDev = origin.includes('ais-dev-');
    const publicOrigin = isDev ? origin.replace('ais-dev-', 'ais-pre-') : origin;
    const terminalUrl = `${publicOrigin}${path}?app=vereador`;

    const text = `🏛️ CÂMARA MUNICIPAL DE ITAPURANGA\n🔐 CREDENCIAIS DE ACESSO AO TERMINAL DO VEREADOR\n----------------------------------------\nParlamentar: ${c.parliamentaryName}\nNome Civil: ${c.fullName}\nPartido: ${c.party} | Cargo: ${c.role}\nMatrícula: ${c.matricula || '00' + (list.indexOf(c) + 1) + '/2026'}\nPIN de Votação: ${c.accessPin || '1234'}\nSenha Geral: ${c.accessPassword || 'itapuranga' + (c.accessPin || '1234')}\n----------------------------------------\n📱 Link do Terminal Móvel: ${terminalUrl}\n(Abra o link acima no navegador do celular ou escaneie o QR Code no Plenário)`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedCardId(c.id);
      setTimeout(() => setCopiedCardId(null), 2500);
    }
  };

  // Quick Text Parser for pasting list of councillors
  const handleParseRawText = () => {
    if (!rawTextImport.trim()) return;
    const lines = rawTextImport.split('\n').filter((l) => l.trim().length > 0);
    const parsed: Councillor[] = lines.map((line, idx) => {
      const parts = line.split('-').map((p) => p.trim());
      const name = parts[0] || `Vereador ${idx + 1}`;
      const party = parts[1] ? parts[1].toUpperCase() : 'MDB';
      const role = parts[2] as LegislativeRole || 'Vereador';
      const pin = `10${idx + 1 < 10 ? '0' + (idx + 1) : idx + 1}`;
      return {
        id: `c_import_${Date.now()}_${idx}`,
        fullName: name,
        parliamentaryName: name.startsWith('Vereador') ? name : `Vereador(a) ${name}`,
        party: party,
        role: role.includes('Presidente') ? 'Presidente' : role.includes('Secretário') ? '1º Secretário' : 'Vereador',
        status: 'presente',
        matricula: `0${idx + 1}/2026`,
        accessPin: pin,
        accessPassword: `itapuranga${pin}`,
        isBlocked: false,
        biometryRegistered: true
      };
    });

    handleSave(parsed);
    setShowImportModal(false);
    setRawTextImport('');
  };

  const setRoleForCouncillor = (role: LegislativeRole, councillorId: string) => {
    const updated = list.map((c) => {
      if (c.role === role && role !== 'Vereador' && c.id !== councillorId) {
        return { ...c, role: 'Vereador' as LegislativeRole };
      }
      if (c.id === councillorId) {
        return { ...c, role };
      }
      return c;
    });
    handleSave(updated);
  };

  // Find active board members
  const presidente = list.find((c) => c.role === 'Presidente');
  const vicePresidente = list.find((c) => c.role === 'Vice-Presidente');
  const primeiroSecretario = list.find((c) => c.role === '1º Secretário');
  const segundoSecretario = list.find((c) => c.role === '2º Secretário');

  const totalActiveAccess = list.filter(c => !c.isBlocked).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-white/10 flex items-center justify-center text-blue-400 border border-white/20 shrink-0">
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-sans">
              Gestão de Parlamentares e Controle de Acessos ({list.length} Vereadores)
            </h2>
            <p className="text-xs text-slate-300">
              Cadastre os parlamentares, componha a Mesa Diretora e gerencie as credenciais e PINs individuais de votação no terminal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleUnifyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/40 rounded text-xs font-black transition-all cursor-pointer shadow-md"
            title="Unifica os cadastros de vereadores pelo CPF/Matrícula/Nome, elimina registros duplicados e sincroniza no banco de dados"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> 
            <span>Unificar & Limpar Duplicados</span>
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <Users className="w-3.5 h-3.5 text-blue-400" /> Colar Lista em Texto
          </button>

          <button
            onClick={handleRestoreDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded text-xs font-bold transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-300" /> Restaurar 11 Oficiais
          </button>
        </div>
      </div>

      {unificationNotice && (
        <div className="p-3.5 bg-emerald-950/90 border border-emerald-500/60 rounded-xl text-emerald-200 text-xs font-bold flex items-center justify-between shadow-md animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{unificationNotice}</span>
          </div>
          <button 
            onClick={() => setUnificationNotice(null)}
            className="text-emerald-400 hover:text-white text-xs underline font-bold cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSubTab('cadastros')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'cadastros'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Cadastro & Mesa Diretora</span>
          <span className="px-1.5 py-0.2 bg-black/20 rounded-full text-[10px]">{list.length}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('acessos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'acessos'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Key className="w-4 h-4 text-amber-300" />
          <span>🔐 Controle de Acessos & PINs do Terminal</span>
          <span className="px-1.5 py-0.2 bg-emerald-500 text-white rounded-full text-[10px]">
            {totalActiveAccess} Ativos
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('assiduidade')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'assiduidade'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4 text-amber-300" />
          <span>Assiduidade Oficial 2025/2026</span>
          <span className="px-1.5 py-0.2 bg-emerald-700 text-white rounded-full text-[10px]">
            83 Sessões
          </span>
        </button>
      </div>

      {activeSubTab === 'cadastros' && (
        <>
          {/* Mesa Diretora Selection Board */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Composição Oficial da Mesa Diretora
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Selecione os parlamentares titulares para cada cargo diretivo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Presidente */}
              <div className="bg-blue-50/50 border border-blue-200 rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-blue-800 uppercase tracking-wider">
                    Presidente
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-blue-600 text-white rounded">
                    Mesa
                  </span>
                </div>
                <select
                  value={presidente?.id || ''}
                  onChange={(e) => e.target.value && setRoleForCouncillor('Presidente', e.target.value)}
                  className="w-full bg-white border border-blue-300 rounded p-2 text-xs text-slate-900 font-bold focus:border-blue-600 outline-none"
                >
                  <option value="">Selecione o Presidente...</option>
                  {list.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parliamentaryName} ({c.party})
                    </option>
                  ))}
                </select>
                {presidente ? (
                  <p className="text-[10px] text-slate-600 font-medium">
                    Titular: <strong className="text-slate-900">{presidente.fullName}</strong> ({presidente.party})
                  </p>
                ) : (
                  <p className="text-[10px] text-red-600 italic">Nenhum Presidente selecionado</p>
                )}
              </div>

              {/* Vice-Presidente */}
              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                    Vice-Presidente
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-600 text-white rounded">
                    Mesa
                  </span>
                </div>
                <select
                  value={vicePresidente?.id || ''}
                  onChange={(e) => e.target.value && setRoleForCouncillor('Vice-Presidente', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 font-bold focus:border-blue-600 outline-none"
                >
                  <option value="">Selecione o Vice-Presidente...</option>
                  {list.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parliamentaryName} ({c.party})
                    </option>
                  ))}
                </select>
                {vicePresidente ? (
                  <p className="text-[10px] text-slate-600 font-medium">
                    Titular: <strong className="text-slate-900">{vicePresidente.fullName}</strong> ({vicePresidente.party})
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 italic">Não designado</p>
                )}
              </div>

              {/* 1º Secretário */}
              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                    1º Secretário
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-600 text-white rounded">
                    Mesa
                  </span>
                </div>
                <select
                  value={primeiroSecretario?.id || ''}
                  onChange={(e) => e.target.value && setRoleForCouncillor('1º Secretário', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 font-bold focus:border-blue-600 outline-none"
                >
                  <option value="">Selecione o 1º Secretário...</option>
                  {list.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parliamentaryName} ({c.party})
                    </option>
                  ))}
                </select>
                {primeiroSecretario ? (
                  <p className="text-[10px] text-slate-600 font-medium">
                    Titular: <strong className="text-slate-900">{primeiroSecretario.fullName}</strong> ({primeiroSecretario.party})
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 italic">Não designado</p>
                )}
              </div>

              {/* 2º Secretário */}
              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                    2º Secretário
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-600 text-white rounded">
                    Mesa
                  </span>
                </div>
                <select
                  value={segundoSecretario?.id || ''}
                  onChange={(e) => e.target.value && setRoleForCouncillor('2º Secretário', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded p-2 text-xs text-slate-900 font-bold focus:border-blue-600 outline-none"
                >
                  <option value="">Selecione o 2º Secretário...</option>
                  {list.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parliamentaryName} ({c.party})
                    </option>
                  ))}
                </select>
                {segundoSecretario ? (
                  <p className="text-[10px] text-slate-600 font-medium">
                    Titular: <strong className="text-slate-900">{segundoSecretario.fullName}</strong> ({segundoSecretario.party})
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 italic">Não designado</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Add New Councillor Form */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-sm sticky top-24">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-2.5 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-600" /> Cadastrar Novo Parlamentar
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Nome Completo</label>
                    <input
                      type="text"
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      placeholder="Ex: João Carlos da Silva"
                      className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Nome Parlamentar (Usado na Ata)</label>
                    <input
                      type="text"
                      value={newParliamentaryName}
                      onChange={(e) => setNewParliamentaryName(e.target.value)}
                      placeholder="Ex: Vereador João Silva"
                      className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Partido</label>
                      <input
                        type="text"
                        value={newParty}
                        onChange={(e) => setNewParty(e.target.value)}
                        placeholder="Ex: PL"
                        className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 uppercase font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Cargo na Mesa</label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as LegislativeRole)}
                        className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 font-bold"
                      >
                        <option value="Presidente">Presidente</option>
                        <option value="Vice-Presidente">Vice-Presidente</option>
                        <option value="1º Secretário">1º Secretário</option>
                        <option value="2º Secretário">2º Secretário</option>
                        <option value="Vereador">Vereador</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Matrícula</label>
                      <input
                        type="text"
                        value={newMatricula}
                        onChange={(e) => setNewMatricula(e.target.value)}
                        placeholder="Ex: 012/2026"
                        className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">PIN Inicial (4 Dígitos)</label>
                      <input
                        type="password"
                        maxLength={6}
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="Ex: 1012"
                        className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2"
                  >
                    <Plus className="w-4 h-4" /> Adicionar à Legislatura
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Roster Table */}
            <div className="lg:col-span-2">
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Membros Cadastrados ({list.length})
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Presidente + Mesa + Parlamentares
                  </span>
                </div>

                <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  {list.map((c, index) => (
                    <div
                      key={c.id}
                      className="bg-slate-50 border border-slate-200 rounded p-3 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.photoUrl || getCouncillorPhotoUrl(c)}
                          alt={c.parliamentaryName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-300 shrink-0 bg-slate-200"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                        <span className="w-6 h-6 rounded bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>

                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-xs text-slate-900">
                              {c.parliamentaryName}
                            </p>
                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200 rounded">
                              {c.party}
                            </span>
                            {c.role !== 'Vereador' && (
                              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 rounded">
                                {c.role}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Nome civil: {c.fullName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedCardCouncillor(c)}
                          className="p-1 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold px-2 py-1 border border-slate-200 bg-white shadow-xs"
                          title="Visualizar Cartão de Acesso do Vereador"
                        >
                          <FileBadge className="w-3.5 h-3.5 text-amber-600" />
                          <span className="hidden sm:inline">Credencial</span>
                        </button>

                        <button
                          onClick={() => setEditingCouncillor(c)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold px-2 py-1 border border-slate-200 bg-white shadow-xs"
                          title="Editar dados e credenciais"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                          <span>Editar</span>
                        </button>

                        <button
                          onClick={() => handleRemove(c.id)}
                          className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer p-1.5"
                          title="Excluir parlamentar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: ACCESS CONTROL & CREDENTIALS MANAGEMENT */}
      {activeSubTab === 'acessos' && (
        <div className="space-y-6">
          {/* Top Info Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-600 text-white rounded-lg shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                  Segurança e Controle de Acesso Individual ao Terminal do Vereador
                </h3>
                <p className="text-xs text-amber-800 mt-0.5">
                  Cada vereador possui um <strong>PIN secreto exclusivo</strong> de 4 dígitos e senha individual. No celular ou terminal, o parlamentar só consegue registrar presença e votar após autenticar suas credenciais.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  list.forEach(c => handleCopyCredentialsText(c));
                  alert('Todas as credenciais foram formatadas para envio.');
                }}
                className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Imprimir Relação</span>
              </button>
            </div>
          </div>

          {/* Credentials Grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-600" />
                  Relação de Credenciais Individuais ({list.length} Parlamentares)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Gerencie PINs, bloqueios de segurança e emita os comprovantes de acesso aos gabinetes.
                </p>
              </div>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                Sessão Eletrônica 2026
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {list.map((c, index) => {
                const pin = c.accessPin || `10${index + 1 < 10 ? '0' + (index + 1) : index + 1}`;
                const isPinVisible = showPins[c.id];
                const isBlocked = Boolean(c.isBlocked);

                return (
                  <div
                    key={c.id}
                    className={`border rounded-xl p-4 transition-all relative ${
                      isBlocked
                        ? 'bg-red-50/60 border-red-200'
                        : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-blue-300 shadow-xs'
                    }`}
                  >
                    {/* Header with status badge */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative shrink-0">
                          <img
                            src={c.photoUrl || getCouncillorPhotoUrl(c)}
                            alt={c.parliamentaryName}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs bg-slate-200"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                              const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                          <div className="w-10 h-10 rounded-full bg-blue-700 text-white font-extrabold text-xs items-center justify-center border-2 border-white shadow-xs hidden">
                            {c.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                            {c.parliamentaryName}
                          </h4>
                          <span className="inline-block text-[10px] font-bold text-slate-500">
                            {c.party} • {c.role}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleBlockAccess(c.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer flex items-center gap-1 transition-all ${
                          isBlocked
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300'
                        }`}
                        title={isBlocked ? 'Clique para Desbloquear Acesso' : 'Clique para Bloquear Acesso'}
                      >
                        {isBlocked ? (
                          <>
                            <Lock className="w-2.5 h-2.5" /> BLOQUEADO
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> ATIVO
                          </>
                        )}
                      </button>
                    </div>

                    {/* Credential Data Box */}
                    <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-2 mb-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Matrícula / ID:
                        </span>
                        <span className="font-mono font-bold text-slate-800">
                          {c.matricula || `00${index + 1}/2026`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          PIN de Votação:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-xs">
                            {isPinVisible ? pin : '••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleShowPin(c.id)}
                            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                            title={isPinVisible ? 'Ocultar PIN' : 'Visualizar PIN'}
                          >
                            {isPinVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Biometria Digital:
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                          <Fingerprint className="w-3 h-3 text-blue-600" /> Habilitada
                        </span>
                      </div>

                      {c.lastLoginAt && (
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                          <span>Último Acesso:</span>
                          <span className="font-mono">{new Date(c.lastLoginAt).toLocaleDateString()} {new Date(c.lastLoginAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-1.5 pt-1">
                      <button
                        onClick={() => setSelectedCardCouncillor(c)}
                        className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <FileBadge className="w-3.5 h-3.5 text-blue-600" />
                        <span>Cartão Oficial</span>
                      </button>

                      <button
                        onClick={() => handleCopyCredentialsText(c)}
                        className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Copiar dados para enviar pelo WhatsApp"
                      >
                        {copiedCardId === c.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5 text-slate-600" />
                        )}
                      </button>

                      <button
                        onClick={() => setEditingCouncillor(c)}
                        className="py-1.5 px-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Editar PIN ou senha"
                      >
                        <Key className="w-3 h-3 text-amber-400" />
                        <span>Alterar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SubTab: Assiduidade Oficial 2025/2026 */}
      {activeSubTab === 'assiduidade' && (() => {
        const stats = getAttendanceStats(attendanceYear === 'all' ? undefined : attendanceYear);

        return (
          <div className="space-y-6">
            {/* Filter and Overview Banner */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl p-6 border border-slate-700 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-bold uppercase tracking-wider">
                      Portal da Transparência • MP 29
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Câmara Municipal de Itapuranga</span>
                  </div>
                  <h3 className="text-xl font-black text-white mt-1">
                    Ranking e Estatísticas Oficiais de Assiduidade
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                    Registro de presença consolidado dos vereadores a partir das atas e listas oficiais publicadas no Portal da Transparência da Câmara Municipal de Itapuranga (GO).
                  </p>
                </div>

                {/* Year Filter Buttons */}
                <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700 shrink-0">
                  <button
                    onClick={() => setAttendanceYear('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      attendanceYear === 'all'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    2025 e 2026 (83)
                  </button>
                  <button
                    onClick={() => setAttendanceYear('2026')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      attendanceYear === '2026'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    2026 (14)
                  </button>
                  <button
                    onClick={() => setAttendanceYear('2025')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      attendanceYear === '2025'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    2025 (69)
                  </button>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-700/80">
                <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block uppercase">Sessões Oficiais</span>
                  <span className="text-2xl font-black text-white">{stats.totalSessions}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Listas públicas MP 29</span>
                </div>

                <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block uppercase">Presenças Totais</span>
                  <span className="text-2xl font-black text-emerald-400">
                    {stats.councillors.reduce((acc, c) => acc + c.presences, 0)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Registros confirmados</span>
                </div>

                <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block uppercase">Média Geral da Casa</span>
                  <span className="text-2xl font-black text-blue-400">{stats.overallAttendanceRate}%</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Assiduidade parlamentar</span>
                </div>

                <div className="bg-slate-800/80 rounded-lg p-3.5 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block uppercase">Mais Assíduo</span>
                  <span className="text-sm font-black text-amber-300 truncate block mt-1">
                    {stats.councillors[0]?.parliamentaryName || stats.councillors[0]?.fullName || 'N/A'}
                  </span>
                  <span className="text-[10px] text-amber-400/90 font-bold block">
                    {stats.councillors[0]?.attendanceRate}% de Presença
                  </span>
                </div>
              </div>
            </div>

            {/* Ranking Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    Quadro Geral de Assiduidade dos Parlamentares
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Calculado com base nas presenças assinadas nas listas oficiais da Câmara Municipal de Itapuranga
                  </p>
                </div>

                <a
                  href="https://acessoainformacao.camaraitapuranga.go.gov.br/cidadao/atos_adm/mp/id=29"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Portal Oficial MP 29</span>
                </a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-extrabold text-[11px] uppercase">
                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4">Parlamentar</th>
                      <th className="py-3 px-4 text-center">Presenças</th>
                      <th className="py-3 px-4 text-center">Faltas / Ausências</th>
                      <th className="py-3 px-4 text-center">Assiduidade</th>
                      <th className="py-3 px-4 w-44">Desempenho</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.councillors.map((row, index) => {
                      const councillorMatch = list.find(c => c.fullName.toLowerCase() === row.fullName.toLowerCase() || c.parliamentaryName.toLowerCase() === row.parliamentaryName.toLowerCase());

                      return (
                        <tr key={row.fullName} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-4 text-center">
                            {index === 0 && <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-black text-xs">🥇</span>}
                            {index === 1 && <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-800 font-black text-xs">🥈</span>}
                            {index === 2 && <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/20 text-amber-900 font-black text-xs">🥉</span>}
                            {index > 2 && <span className="font-mono font-bold text-slate-500">{index + 1}º</span>}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-extrabold text-slate-900 text-sm">{row.parliamentaryName || row.fullName}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              {(row.party || councillorMatch?.party) && (
                                <span className="font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                                  {row.party || councillorMatch?.party}
                                </span>
                              )}
                              {councillorMatch?.role && (
                                <span className="text-slate-600 font-semibold">{councillorMatch.role}</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              <Check className="w-3 h-3 text-emerald-600" />
                              {row.presences}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {row.absences}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`font-mono font-black text-sm ${
                              row.attendanceRate >= 90
                                ? 'text-emerald-700'
                                : row.attendanceRate >= 75
                                ? 'text-blue-700'
                                : 'text-amber-700'
                            }`}>
                              {row.attendanceRate}%
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  row.attendanceRate >= 90
                                    ? 'bg-emerald-500'
                                    : row.attendanceRate >= 75
                                    ? 'bg-blue-500'
                                    : 'bg-amber-500'
                                }`}
                                style={{ width: `${row.attendanceRate}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Access Card / Credential Pass Modal */}
      {selectedCardCouncillor && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  Cartão de Credenciais do Parlamentar
                </h3>
              </div>
              <button
                onClick={() => setSelectedCardCouncillor(null)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Official Badge Layout */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-xl p-5 border border-slate-700 shadow-xl space-y-4 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-white/10 rounded-lg">
                    <ItapurangaLogo className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                      Câmara de Itapuranga - GO
                    </h4>
                    <p className="text-[9px] text-slate-300 uppercase tracking-widest font-mono">
                      Terminal de Votação Digital
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded uppercase">
                  Oficial
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <img
                    src={selectedCardCouncillor.photoUrl || getCouncillorPhotoUrl(selectedCardCouncillor)}
                    alt={selectedCardCouncillor.parliamentaryName}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-white/50 shadow-md bg-slate-800"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                      const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="w-16 h-16 rounded-xl bg-blue-600 border-2 border-white/30 items-center justify-center text-white font-black text-lg shadow-md shrink-0 hidden">
                    {selectedCardCouncillor.parliamentaryName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white leading-tight">
                    {selectedCardCouncillor.parliamentaryName}
                  </h3>
                  <p className="text-xs text-slate-300 font-medium">
                    {selectedCardCouncillor.fullName}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-1.5 py-0.5 bg-blue-500/30 text-blue-200 rounded text-[10px] font-bold">
                      {selectedCardCouncillor.party}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">
                      {selectedCardCouncillor.role}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white/5 border border-white/10 rounded-lg p-3">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    Matrícula Oficial
                  </span>
                  <span className="font-mono font-bold text-xs text-white">
                    {selectedCardCouncillor.matricula || '001/2026'}
                  </span>
                </div>

                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    PIN Secreto de Votação
                  </span>
                  <span className="font-mono font-black text-sm text-amber-300 tracking-widest">
                    {selectedCardCouncillor.accessPin || '1234'}
                  </span>
                </div>

                <div className="col-span-2 pt-1 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300">
                  <span>Senha Pessoal: <strong className="font-mono text-white">{selectedCardCouncillor.accessPassword || 'itapuranga' + (selectedCardCouncillor.accessPin || '1234')}</strong></span>
                  <span className="text-emerald-400 font-bold">● Acesso Ativo</span>
                </div>
              </div>

              <p className="text-[9px] text-slate-400 leading-relaxed italic text-center">
                Este PIN é de uso estritamente pessoal e intransferível. Utilize-o para confirmar seus votos nominais no Plenário.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleCopyCredentialsText(selectedCardCouncillor)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-sm cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                {copiedCardId === selectedCardCouncillor.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copiado com Sucesso!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Copiar para Enviar ao Vereador</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSelectedCardCouncillor(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Text Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" /> Colar Lista de Vereadores em Texto
              </h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Cole abaixo uma lista de vereadores (um por linha) no formato: <br />
              <code className="text-blue-700 font-mono text-[11px]">Nome do Vereador - Partido - Cargo</code>
            </p>

            <textarea
              value={rawTextImport}
              onChange={(e) => setRawTextImport(e.target.value)}
              rows={8}
              placeholder={`Antônio Carlos de Oliveira - MDB - Presidente
Maria Lúcia Fernandes - UNIÃO - Vice-Presidente
Roberto Ribeiro da Silva - PL - 1º Secretário
Cláudio José dos Santos - PP - 2º Secretário`}
              className="w-full bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-900 font-mono outline-none focus:border-blue-600"
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleParseRawText}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded shadow-sm cursor-pointer"
              >
                Importar Lista
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Councillor & Credentials Modal */}
      {editingCouncillor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-900 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-blue-600" /> Editar Cadastro & Credenciais
              </h3>
              <button
                onClick={() => setEditingCouncillor(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                <span className="block text-[10px] font-extrabold text-blue-700 uppercase tracking-wider">
                  1. Dados Parlamentares
                </span>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                    Nome Completo (Civil)
                  </label>
                  <input
                    type="text"
                    value={editingCouncillor.fullName}
                    onChange={(e) => setEditingCouncillor({ ...editingCouncillor, fullName: e.target.value })}
                    placeholder="Ex: João Carlos da Silva"
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-bold outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                    Nome Parlamentar (Usado na Ata e Painel)
                  </label>
                  <input
                    type="text"
                    value={editingCouncillor.parliamentaryName}
                    onChange={(e) => setEditingCouncillor({ ...editingCouncillor, parliamentaryName: e.target.value })}
                    placeholder="Ex: Vereador João Silva"
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-bold outline-none focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                      Partido
                    </label>
                    <input
                      type="text"
                      value={editingCouncillor.party}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, party: e.target.value.toUpperCase() })}
                      placeholder="Ex: PL"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-bold outline-none focus:border-blue-600 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                      Cargo na Mesa / Casa
                    </label>
                    <select
                      value={editingCouncillor.role}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, role: e.target.value as LegislativeRole })}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 font-bold outline-none focus:border-blue-600"
                    >
                      <option value="Presidente">Presidente</option>
                      <option value="Vice-Presidente">Vice-Presidente</option>
                      <option value="1º Secretário">1º Secretário</option>
                      <option value="2º Secretário">2º Secretário</option>
                      <option value="Vereador">Vereador</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1.5">
                    Foto Oficial do Parlamentar (Armazenada Localmente no Sistema)
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={editingCouncillor.photoUrl || getCouncillorPhotoUrl(editingCouncillor)}
                      alt="Prévia da Foto"
                      className="w-14 h-14 rounded-xl object-cover border-2 border-slate-300 shadow-xs bg-slate-100 shrink-0"
                      onError={(e) => { (e.target as HTMLElement).style.opacity = '0.3'; }}
                    />
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={editingCouncillor.photoUrl || ''}
                        onChange={(e) => setEditingCouncillor({ ...editingCouncillor, photoUrl: e.target.value })}
                        placeholder="Ex: /councillors/divino_rezende.jpg"
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-mono text-[11px] outline-none focus:border-blue-600"
                      />
                      <p className="text-[10px] text-slate-500">
                        Caminho local das fotos oficiais baixadas em <code className="bg-slate-200 px-1 rounded">/public/councillors/</code>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security & Access Section */}
              <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 space-y-3">
                <span className="block text-[10px] font-extrabold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-600" />
                  2. Credenciais de Acesso & PIN de Votação
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Matrícula
                    </label>
                    <input
                      type="text"
                      value={editingCouncillor.matricula || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, matricula: e.target.value })}
                      placeholder="Ex: 001/2026"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 font-mono font-bold outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      PIN de Votação (4 a 6 dígitos)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={editingCouncillor.accessPin || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, accessPin: e.target.value })}
                      placeholder="Ex: 1001"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 font-mono font-black text-sm outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Senha Alfanumérica
                    </label>
                    <input
                      type="text"
                      value={editingCouncillor.accessPassword || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, accessPassword: e.target.value })}
                      placeholder="Ex: itapuranga1001"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 font-mono outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      CPF (Opcional)
                    </label>
                    <input
                      type="text"
                      value={editingCouncillor.cpf || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, cpf: e.target.value })}
                      placeholder="000.000.000-00"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 font-mono outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      E-mail Institucional
                    </label>
                    <input
                      type="email"
                      value={editingCouncillor.email || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, email: e.target.value })}
                      placeholder="vereador@itapuranga.go.leg.br"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      Telefone / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={editingCouncillor.phone || ''}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, phone: e.target.value })}
                      placeholder="(62) 99999-0000"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!editingCouncillor.isBlocked}
                      onChange={(e) => setEditingCouncillor({ ...editingCouncillor, isBlocked: !e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Acesso ao Terminal Autorizado e Ativo
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingCouncillor(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEditedCouncillor}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Cadastro & PIN</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
