import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  RotateCcw, 
  Sparkles, 
  UserCheck, 
  Edit2, 
  Save 
} from 'lucide-react';
import { Councillor, LegislativeRole } from '../types';
import { DEFAULT_COUNCILLORS } from '../data/defaults';

interface CouncillorsManagerProps {
  councillors: Councillor[];
  onUpdateCouncillors: (councillors: Councillor[]) => void;
}

export const CouncillorsManager: React.FC<CouncillorsManagerProps> = ({
  councillors,
  onUpdateCouncillors,
}) => {
  const [list, setList] = useState<Councillor[]>(councillors);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New Councillor Form
  const [newFullName, setNewFullName] = useState('');
  const [newParliamentaryName, setNewParliamentaryName] = useState('');
  const [newParty, setNewParty] = useState('');
  const [newRole, setNewRole] = useState<LegislativeRole>('Vereador');

  // Text Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [rawTextImport, setRawTextImport] = useState('');

  const handleSave = (updated: Councillor[]) => {
    setList(updated);
    onUpdateCouncillors(updated);
  };

  const handleAdd = () => {
    if (!newFullName || !newParliamentaryName) return;
    const newC: Councillor = {
      id: `c_${Date.now()}`,
      fullName: newFullName,
      parliamentaryName: newParliamentaryName,
      party: newParty.toUpperCase() || 'SEM PARTIDO',
      role: newRole,
      status: 'presente',
    };
    const updated = [...list, newC];
    handleSave(updated);
    setNewFullName('');
    setNewParliamentaryName('');
    setNewParty('');
    setNewRole('Vereador');
  };

  const handleRemove = (id: string) => {
    const updated = list.filter((c) => c.id !== id);
    handleSave(updated);
  };

  const handleRestoreDefault = () => {
    handleSave(DEFAULT_COUNCILLORS);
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
      return {
        id: `c_import_${Date.now()}_${idx}`,
        fullName: name,
        parliamentaryName: name.startsWith('Vereador') ? name : `Vereador(a) ${name}`,
        party: party,
        role: role.includes('Presidente') ? 'Presidente' : role.includes('Secretário') ? '1º Secretário' : 'Vereador',
        status: 'presente',
      };
    });

    handleSave(parsed);
    setShowImportModal(false);
    setRawTextImport('');
  };

  const setRoleForCouncillor = (role: LegislativeRole, councillorId: string) => {
    const updated = list.map((c) => {
      // If another councillor had this specific board role, demote them to Vereador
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
              Cadastro de Vereadores e Composição da Mesa Diretora ({list.length})
            </h2>
            <p className="text-xs text-slate-300">
              Cadastre todos os parlamentares da Casa e defina os ocupantes dos cargos da Mesa Diretora para a redação automática das Atas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Colar Lista em Texto
          </button>

          <button
            onClick={handleRestoreDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded text-xs font-bold transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-300" /> Restaurar Padrão
          </button>
        </div>
      </div>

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
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-200 text-slate-700 rounded">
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
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-200 text-slate-700 rounded">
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
              <p className="text-[10px] text-amber-600 italic">Pendente de seleção</p>
            )}
          </div>

          {/* 2º Secretário */}
          <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                2º Secretário
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-slate-200 text-slate-700 rounded">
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
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Nome Parlamentar (Usado na Ata)</label>
                <input
                  type="text"
                  value={newParliamentaryName}
                  onChange={(e) => setNewParliamentaryName(e.target.value)}
                  placeholder="Ex: Vereador João Silva"
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Partido</label>
                  <input
                    type="text"
                    value={newParty}
                    onChange={(e) => setNewParty(e.target.value)}
                    placeholder="Ex: MDB"
                    className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">Cargo na Mesa</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as LegislativeRole)}
                    className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 outline-none focus:border-blue-600"
                  >
                    <option value="Presidente">Presidente</option>
                    <option value="Vice-Presidente">Vice-Presidente</option>
                    <option value="1º Secretário">1º Secretário</option>
                    <option value="2º Secretário">2º Secretário</option>
                    <option value="Vereador">Vereador</option>
                  </select>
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

                  <button
                    onClick={() => handleRemove(c.id)}
                    className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                    title="Excluir parlamentar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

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
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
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
    </div>
  );
};
