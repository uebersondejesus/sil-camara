import React from 'react';
import { 
  Crown, 
  FileSignature, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  RotateCcw,
  Sparkles,
  Info,
  UserCheck,
  Users
} from 'lucide-react';
import { Councillor, BoardSubstitution } from '../types';
import { PlenarySession } from '../data/plenaryData';
import { getCouncillorPhotoUrl } from '../utils/councillorPhotos';

interface BoardSubstitutionManagerProps {
  session: PlenarySession;
  councillorsAttendance: Councillor[];
  onAssignSubstitute: (
    role: 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário',
    substituteId: string,
    substituteName: string,
    originalName: string
  ) => void;
  onClearSubstitute: (role: 'Presidente' | 'Vice-Presidente' | '1º Secretário' | '2º Secretário') => void;
}

export const BoardSubstitutionManager: React.FC<BoardSubstitutionManagerProps> = ({
  session,
  councillorsAttendance,
  onAssignSubstitute,
  onClearSubstitute
}) => {
  const info = session.sessionInfo;
  const list = councillorsAttendance;

  // 1. Identifica os membros titulares da Mesa Diretora para esta sessão
  const titularPresident = list.find(c => 
    c.fullName === info.presidentName || 
    (c.role && c.role.toLowerCase() === 'presidente')
  ) || list.find(c => c.role?.toLowerCase().includes('presidente') && !c.role?.toLowerCase().includes('vice'));

  const titularVicePresident = list.find(c => 
    c.fullName === info.vicePresidentName ||
    (c.role && (c.role.toLowerCase().includes('vice-presidente') || c.role.toLowerCase().includes('vice presidente') || c.role.toLowerCase() === 'vice'))
  );

  const titularSecretary = list.find(c => 
    c.fullName === info.secretaryName ||
    (c.role && (c.role.toLowerCase().includes('1º secretário') || c.role.toLowerCase().includes('1º secretario') || c.role.toLowerCase() === 'secretário'))
  );

  const titularSecondSecretary = list.find(c =>
    c.fullName === info.secondSecretaryName ||
    (c.role && (c.role.toLowerCase().includes('2º secretário') || c.role.toLowerCase().includes('2º secretario')))
  );

  // Status de presença física dos titulares
  const isPresidentAbsent = titularPresident ? titularPresident.status !== 'presente' : false;
  const isVicePresidentAbsent = titularVicePresident ? titularVicePresident.status !== 'presente' : false;
  const isSecretaryAbsent = titularSecretary ? titularSecretary.status !== 'presente' : false;
  const isSecondSecretaryAbsent = titularSecondSecretary ? titularSecondSecretary.status !== 'presente' : false;

  // Substituições registradas
  const currentSubs = info.boardSubstitutions || [];
  
  const presSub = currentSubs.find(s => s.role === 'Presidente') || (info.substitutedPresidentName ? {
    role: 'Presidente',
    originalMemberName: titularPresident?.fullName || info.presidentName,
    substituteCouncillorId: '',
    substituteCouncillorName: info.substitutedPresidentName
  } as BoardSubstitution : undefined);

  const viceSub = currentSubs.find(s => s.role === 'Vice-Presidente') || (info.substitutedVicePresidentName ? {
    role: 'Vice-Presidente',
    originalMemberName: titularVicePresident?.fullName || info.vicePresidentName || 'Vice-Presidente',
    substituteCouncillorId: '',
    substituteCouncillorName: info.substitutedVicePresidentName
  } as BoardSubstitution : undefined);

  const secSub = currentSubs.find(s => s.role === '1º Secretário' || s.role === 'Secretário') || (info.substitutedSecretaryName ? {
    role: '1º Secretário',
    originalMemberName: titularSecretary?.fullName || info.secretaryName,
    substituteCouncillorId: '',
    substituteCouncillorName: info.substitutedSecretaryName
  } as BoardSubstitution : undefined);

  const secondSecSub = currentSubs.find(s => s.role === '2º Secretário') || undefined;

  // Verifica se a Vice-Presidente titular assumiu a Presidência dos Trabalhos
  const isVicePresPresiding = Boolean(
    isPresidentAbsent &&
    presSub &&
    titularVicePresident &&
    (
      presSub.substituteCouncillorName === titularVicePresident.fullName ||
      (titularVicePresident.parliamentaryName && presSub.substituteCouncillorName.includes(titularVicePresident.parliamentaryName))
    )
  );

  // Verifica se a 2ª Secretária assumiu a 1ª Secretaria
  const isSecondSecAssumedFirst = Boolean(
    isSecretaryAbsent &&
    secSub &&
    titularSecondSecretary &&
    (
      secSub.substituteCouncillorName === titularSecondSecretary.fullName ||
      (titularSecondSecretary.parliamentaryName && secSub.substituteCouncillorName.includes(titularSecondSecretary.parliamentaryName))
    )
  );

  // A vaga de Vice-Presidência está aberta se:
  // a) A Vice-Presidente titular assumiu a Presidência dos Trabalhos; OU
  // b) A Vice-Presidente titular está ausente.
  const isVicePresidencyOpen = isVicePresPresiding || isVicePresidentAbsent;

  // Lista de vereadores presentes
  const presentCouncillors = list.filter(c => c.status === 'presente');

  // Identifica quem está atualmente exercendo cada cargo para não duplicar no mesmo assento da Mesa
  const activePresidingCouncillorName = presSub?.substituteCouncillorName || (isPresidentAbsent ? null : (titularPresident?.fullName || info.presidentName));
  const activeSecretaryCouncillorName = secSub?.substituteCouncillorName || (isSecretaryAbsent ? null : (titularSecretary?.fullName || info.secretaryName));
  const activeViceCouncillorName = viceSub?.substituteCouncillorName || (isVicePresidencyOpen ? null : (titularVicePresident?.fullName || info.vicePresidentName));

  // Vereadores disponíveis para assumir a Vice-Presidência
  const availableForVice = presentCouncillors.filter(c => 
    c.fullName !== activePresidingCouncillorName &&
    c.fullName !== activeSecretaryCouncillorName
  );

  // Vereadores disponíveis para assumir a Presidência
  const availableForPres = presentCouncillors.filter(c =>
    c.fullName !== activeSecretaryCouncillorName &&
    c.fullName !== activeViceCouncillorName
  );

  // Vereadores disponíveis para assumir o 1º Secretariado
  const availableForSec = presentCouncillors.filter(c =>
    c.fullName !== activePresidingCouncillorName &&
    c.fullName !== activeViceCouncillorName
  );

  // Vereadores disponíveis para assumir o 2º Secretariado
  const availableForSecondSec = presentCouncillors.filter(c =>
    c.fullName !== activePresidingCouncillorName &&
    c.fullName !== activeViceCouncillorName &&
    c.fullName !== activeSecretaryCouncillorName
  );

  // Contagem de substituições pendentes
  const pendingSubsList: string[] = [];
  if (isPresidentAbsent && !presSub) {
    pendingSubsList.push('Presidência dos Trabalhos');
  }
  if (isVicePresidencyOpen && !viceSub) {
    pendingSubsList.push(isVicePresPresiding ? 'Vice-Presidência (vaga aberta pela Vice na Presidência)' : 'Vice-Presidência (titular ausente)');
  }
  if (isSecretaryAbsent && !secSub) {
    pendingSubsList.push('1º Secretariado');
  }

  const pendingSubstitutionsCount = pendingSubsList.length;
  const anySubstitutionActive = Boolean(presSub || viceSub || secSub || secondSecSub);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-0">
      {/* Header do Módulo da Mesa */}
      <div className="px-6 py-4 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/30 border border-blue-400/30 rounded-xl text-blue-300">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-black text-white text-base uppercase tracking-wide">
                Mesa Diretora da Sessão & Substituições Regimentais
              </h3>
              {pendingSubstitutionsCount > 0 ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 bg-rose-500 text-white animate-pulse">
                  <AlertTriangle className="w-3 h-3" />
                  {pendingSubstitutionsCount} Substituto(s) Pendente(s)
                </span>
              ) : anySubstitutionActive ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 bg-amber-400 text-amber-950 font-bold">
                  <CheckCircle2 className="w-3 h-3 text-amber-900" />
                  Mesa Composta com Substituições
                </span>
              ) : (
                <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full text-xs font-black uppercase flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  Titulares Presentes
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Gestão da Mesa de Condução dos Trabalhos: quando a Vice-Presidente assume a Presidência ou membros faltam, escolha um dos vereadores presentes para assumir a vaga.
            </p>
          </div>
        </div>

        <div className="text-right text-xs text-slate-300 hidden sm:block">
          <span className="text-slate-400">Local: </span>
          <strong className="text-white">{info.location || 'Plenário Vereador Hugo Coelho'}</strong>
        </div>
      </div>

      {/* Alerta de Ação Obrigatória se houver pendências regimentais */}
      {pendingSubstitutionsCount > 0 && (
        <div className="px-6 py-3.5 bg-rose-50 border-b border-rose-200 flex items-start sm:items-center gap-3 text-rose-900">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-xs sm:text-sm font-bold flex-1">
            <span>Atenção Regimental: </span>
            <span className="font-medium text-rose-800">
              Há vaga(s) em aberto na Mesa Diretora para esta sessão ({pendingSubsList.join(', ')}). Selecione qual dos vereadores presentes assumirá o cargo para oficializar a ata e os relatórios.
            </span>
          </div>
        </div>
      )}

      {/* Banner explicativo quando a Vice-Presidente assume a Presidência */}
      {isVicePresPresiding && (
        <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-start sm:items-center gap-3 text-amber-900">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-xs sm:text-sm">
            <span className="font-extrabold text-amber-950">Sucessão Regimental Ativa: </span>
            <span className="font-medium text-amber-800">
              A Vice-Presidente titular ({titularVicePresident?.fullName}) assumiu a Presidência dos Trabalhos. O cargo de Vice-Presidente da Mesa encontra-se em aberto para que um dos vereadores presentes assuma a Vice-Presidência nesta sessão.
            </span>
          </div>
        </div>
      )}

      {/* Grid de Cargos da Mesa de Condução dos Trabalhos */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* ======================================================== */}
        {/* CARGO 1: PRESIDENTE DOS TRABALHOS                        */}
        {/* ======================================================== */}
        <div className={`rounded-xl border p-4.5 transition-all flex flex-col justify-between ${
          isPresidentAbsent
            ? presSub
              ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
              : 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-400/40'
            : 'bg-slate-50 border-slate-200'
        }`}>
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-500" />
                Presidência dos Trabalhos
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                !isPresidentAbsent
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
              }`}>
                {!isPresidentAbsent ? 'Titular Presente' : 'Titular Ausente'}
              </span>
            </div>

            <div className="mb-3 flex items-center gap-3">
              <img
                src={titularPresident?.photoUrl || getCouncillorPhotoUrl(titularPresident || info.presidentName)}
                alt="Presidente"
                className="w-12 h-12 rounded-full object-cover border-2 border-amber-300 shadow-xs bg-slate-100 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div>
                <div className="text-xs text-slate-500 font-semibold">Presidente Titular:</div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                  {titularPresident?.fullName || info.presidentName}
                </div>
                {titularPresident && (
                  <span className="text-[11px] text-slate-500 font-medium">
                    {titularPresident.parliamentaryName} ({titularPresident.party})
                  </span>
                )}
              </div>
            </div>

            {/* Se o Presidente titular estiver AUSENTE */}
            {isPresidentAbsent && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-amber-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Quem Presidiu a Sessão:
                  </span>
                  {presSub && (
                    <button
                      type="button"
                      onClick={() => onClearSubstitute('Presidente')}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer flex items-center gap-1"
                      title="Alterar quem presidiu os trabalhos"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Alterar
                    </button>
                  )}
                </div>

                {presSub ? (
                  <div className="p-3 bg-white rounded-lg border border-amber-300 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-black text-slate-900 text-xs sm:text-sm">
                          {presSub.substituteCouncillorName}
                        </div>
                        <div className="text-[11px] font-bold text-amber-700">
                          {isVicePresPresiding ? 'Vice-Presidente assumiu a Presidência' : 'Presidente em exercício na Sessão'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Botão de atalho regimental: Vice-Presidente assume a Presidência */}
                    {titularVicePresident && titularVicePresident.status === 'presente' && (
                      <button
                        type="button"
                        onClick={() => onAssignSubstitute(
                          'Presidente',
                          titularVicePresident.id,
                          titularVicePresident.fullName,
                          titularPresident?.fullName || info.presidentName
                        )}
                        className="w-full text-left p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded-lg text-xs font-bold text-blue-950 transition-all cursor-pointer flex items-center justify-between gap-2 shadow-2xs group"
                      >
                        <div className="flex items-center gap-2">
                          <Crown className="w-3.5 h-3.5 text-blue-600 shrink-0 group-hover:scale-110 transition-transform" />
                          <span>Assumir Vice-Presidente ({titularVicePresident.parliamentaryName || titularVicePresident.fullName})</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      </button>
                    )}

                    {/* Dropdown com todos os vereadores presentes */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Ou selecione outro vereador presente:
                      </label>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          const found = presentCouncillors.find(c => c.id === val);
                          if (found) {
                            onAssignSubstitute(
                              'Presidente',
                              found.id,
                              found.fullName,
                              titularPresident?.fullName || info.presidentName
                            );
                          }
                        }}
                        defaultValue=""
                        className="w-full bg-white border border-rose-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                      >
                        <option value="" disabled>-- Escolha quem presidiu --</option>
                        {availableForPres.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.fullName} ({c.parliamentaryName} - {c.party})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {!isPresidentAbsent && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Titular dirigindo os trabalhos da sessão</span>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* CARGO 2: VICE-PRESIDÊNCIA (COM ESCOLHA DO SUBSTITUTO)    */}
        {/* ======================================================== */}
        <div className={`rounded-xl border p-4.5 transition-all flex flex-col justify-between ${
          isVicePresidencyOpen
            ? viceSub
              ? 'bg-purple-50/80 border-purple-300 shadow-2xs'
              : 'bg-amber-50/90 border-amber-300 ring-2 ring-amber-400/50'
            : 'bg-slate-50 border-slate-200'
        }`}>
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-purple-600" />
                Vice-Presidência da Mesa
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                isVicePresPresiding
                  ? 'bg-blue-100 text-blue-900 border border-blue-300 font-bold'
                  : !isVicePresidentAbsent
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
              }`}>
                {isVicePresPresiding
                  ? 'Assumiu a Presidência'
                  : !isVicePresidentAbsent
                  ? 'Titular Presente'
                  : 'Titular Ausente'}
              </span>
            </div>

            <div className="mb-3 flex items-center gap-3">
              <img
                src={titularVicePresident?.photoUrl || getCouncillorPhotoUrl(titularVicePresident || info.vicePresidentName || 'Gabriella Ribeiro Rodrigues Pessoa')}
                alt="Vice-Presidente"
                className="w-12 h-12 rounded-full object-cover border-2 border-purple-300 shadow-xs bg-slate-100 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div>
                <div className="text-xs text-slate-500 font-semibold">Vice-Presidente Titular:</div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                  {titularVicePresident?.fullName || info.vicePresidentName || 'Gabriella Ribeiro Rodrigues Pessoa'}
                </div>
                {titularVicePresident && (
                  <span className="text-[11px] text-slate-500 font-medium">
                    {titularVicePresident.parliamentaryName} ({titularVicePresident.party})
                  </span>
                )}
              </div>
            </div>

            {/* Cenário A & B: Vice assumiu a Presidência OU Vice está Ausente -> VAGA EM ABERTO NA MESA */}
            {isVicePresidencyOpen && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-purple-900 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                    {isVicePresPresiding ? 'Vereador(a) para Assumir a Vice:' : 'Vice-Presidente em Substituição:'}
                  </span>
                  {viceSub && (
                    <button
                      type="button"
                      onClick={() => onClearSubstitute('Vice-Presidente')}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer flex items-center gap-1"
                      title="Alterar substituto da Vice-Presidência"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Alterar
                    </button>
                  )}
                </div>

                {isVicePresPresiding && !viceSub && (
                  <div className="p-2.5 bg-amber-100/80 border border-amber-300/80 rounded-lg text-[11px] text-amber-950 font-semibold">
                    Como a Vice-Presidente assumiu a Presidência, selecione qual vereador presente ocupará a vaga de Vice-Presidente da Mesa nesta sessão:
                  </div>
                )}

                {viceSub ? (
                  <div className="p-3 bg-white rounded-lg border border-purple-300 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="font-black text-slate-900 text-xs sm:text-sm">
                          {viceSub.substituteCouncillorName}
                        </div>
                        <div className="text-[11px] font-bold text-purple-700">
                          {isVicePresPresiding 
                            ? 'Vice-Presidente ad hoc (vaga aberta na Mesa)' 
                            : 'Vice-Presidente em substituição regimental'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Escolher vereador presente para a vaga:
                    </label>
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const found = presentCouncillors.find(c => c.id === val);
                        if (found) {
                          onAssignSubstitute(
                            'Vice-Presidente',
                            found.id,
                            found.fullName,
                            titularVicePresident?.fullName || info.vicePresidentName || 'Vice-Presidente'
                          );
                        }
                      }}
                      defaultValue=""
                      className="w-full bg-white border border-purple-300 focus:border-purple-600 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                    >
                      <option value="" disabled>-- Escolha quem assumirá a Vice --</option>
                      {availableForVice.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.fullName} ({c.parliamentaryName} - {c.party})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {!isVicePresidencyOpen && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Titular presente no Plenário na Vice-Presidência</span>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* CARGO 3: 1º SECRETÁRIO DA MESA                           */}
        {/* ======================================================== */}
        <div className={`rounded-xl border p-4.5 transition-all flex flex-col justify-between ${
          isSecretaryAbsent
            ? secSub
              ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
              : 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-400/40'
            : 'bg-slate-50 border-slate-200'
        }`}>
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileSignature className="w-3.5 h-3.5 text-blue-500" />
                1º Secretariado da Mesa
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                !isSecretaryAbsent
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
              }`}>
                {!isSecretaryAbsent ? 'Titular Presente' : 'Titular Ausente'}
              </span>
            </div>

            <div className="mb-3 flex items-center gap-3">
              <img
                src={titularSecretary?.photoUrl || getCouncillorPhotoUrl(titularSecretary || info.secretaryName)}
                alt="1º Secretário"
                className="w-12 h-12 rounded-full object-cover border-2 border-indigo-300 shadow-xs bg-slate-100 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div>
                <div className="text-xs text-slate-500 font-semibold">1º Secretário Titular:</div>
                <div className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                  {titularSecretary?.fullName || info.secretaryName}
                </div>
                {titularSecretary && (
                  <span className="text-[11px] text-slate-500 font-medium">
                    {titularSecretary.parliamentaryName} ({titularSecretary.party})
                  </span>
                )}
              </div>
            </div>

            {/* Se o 1º Secretário titular estiver AUSENTE */}
            {isSecretaryAbsent && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-amber-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Secretário ad hoc / Substituto:
                  </span>
                  {secSub && (
                    <button
                      type="button"
                      onClick={() => onClearSubstitute('1º Secretário')}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer flex items-center gap-1"
                      title="Alterar Secretário ad hoc"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Alterar
                    </button>
                  )}
                </div>

                {secSub ? (
                  <div className="p-3 bg-white rounded-lg border border-amber-300 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-black text-slate-900 text-xs sm:text-sm">
                          {secSub.substituteCouncillorName}
                        </div>
                        <div className="text-[11px] font-bold text-amber-700">
                          Secretário(a) ad hoc na Sessão
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Botão de atalho regimental se a 2ª Secretária estiver presente */}
                    {titularSecondSecretary && titularSecondSecretary.status === 'presente' && (
                      <button
                        type="button"
                        onClick={() => onAssignSubstitute(
                          '1º Secretário',
                          titularSecondSecretary.id,
                          titularSecondSecretary.fullName,
                          titularSecretary?.fullName || info.secretaryName
                        )}
                        className="w-full text-left p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded-lg text-xs font-bold text-blue-950 transition-all cursor-pointer flex items-center justify-between gap-2 shadow-2xs group"
                      >
                        <div className="flex items-center gap-2">
                          <FileSignature className="w-3.5 h-3.5 text-blue-600 shrink-0 group-hover:scale-110 transition-transform" />
                          <span>Assumir 2ª Secretária ({titularSecondSecretary.parliamentaryName || titularSecondSecretary.fullName})</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      </button>
                    )}

                    {/* Dropdown com todos os vereadores presentes */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Ou selecione outro vereador presente:
                      </label>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          const found = presentCouncillors.find(c => c.id === val);
                          if (found) {
                            onAssignSubstitute(
                              '1º Secretário',
                              found.id,
                              found.fullName,
                              titularSecretary?.fullName || info.secretaryName
                            );
                          }
                        }}
                        defaultValue=""
                        className="w-full bg-white border border-rose-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                      >
                        <option value="" disabled>-- Escolha quem secretariou --</option>
                        {availableForSec.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.fullName} ({c.parliamentaryName} - {c.party})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {!isSecretaryAbsent && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Titular secretariando os trabalhos da sessão</span>
            </div>
          )}
        </div>

      </div>

      {/* Rodapé Informativo */}
      <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            As substituições da Mesa são integradas em tempo real ao texto oficial da Ata, ao Painel Digital e ao Relatório de Votações.
          </span>
        </div>
        {anySubstitutionActive && (
          <div className="flex items-center gap-1.5 text-blue-900 font-bold bg-blue-100/80 px-2.5 py-1 rounded-md text-[11px] self-start sm:self-auto">
            <Users className="w-3.5 h-3.5 text-blue-700" />
            <span>Substituições sincronizadas com a Ata da Sessão</span>
          </div>
        )}
      </div>
    </div>
  );
};
