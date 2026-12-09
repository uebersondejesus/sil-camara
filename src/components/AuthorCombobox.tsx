import React, { useState, useRef, useEffect } from 'react';
import { User, Search, ChevronDown, Check, Building2, Crown, Users, FileText, Landmark } from 'lucide-react';
import { Councillor } from '../types';
import { getFormattedAuthorList, AuthorCategory } from '../data/authorsAndDepartments';

interface AuthorComboboxProps {
  value: string;
  onChange: (value: string) => void;
  councillors?: Councillor[];
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export const AuthorCombobox: React.FC<AuthorComboboxProps> = ({
  value,
  onChange,
  councillors = [],
  placeholder = 'Selecione ou digite o nome do Autor...',
  required = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const authorCategories = getFormattedAuthorList(councillors);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (authorName: string) => {
    onChange(authorName);
    setSearchTerm('');
    setIsOpen(false);
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('Vereadores')) return <User className="w-3.5 h-3.5 text-blue-600" />;
    if (category.includes('Executivo') || category.includes('Prefeito')) return <Landmark className="w-3.5 h-3.5 text-amber-600" />;
    if (category.includes('Mesa Diretora')) return <Crown className="w-3.5 h-3.5 text-purple-600" />;
    if (category.includes('Comissões')) return <Users className="w-3.5 h-3.5 text-emerald-600" />;
    if (category.includes('Servidores')) return <Building2 className="w-3.5 h-3.5 text-indigo-600" />;
    return <FileText className="w-3.5 h-3.5 text-slate-500" />;
  };

  // Filter categories by search term
  const filteredCategories = authorCategories.map(cat => {
    const matches = cat.items.filter(item =>
      item.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return { ...cat, items: matches };
  }).filter(cat => cat.items.length > 0);

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <input
          type="text"
          required={required}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-9 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
        />
        <User className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown Options List */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
          {/* Quick Search Header */}
          <div className="p-2 bg-slate-50 border-b border-slate-200 sticky top-0 z-10 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar vereador, prefeito, comissão, mesa..."
              className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
          </div>

          {filteredCategories.length === 0 ? (
            <div className="p-4 text-center text-slate-500">
              <p className="font-semibold text-slate-700">Nenhum autor encontrado na tabela.</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Você pode continuar digitando "<strong className="text-slate-800">{value}</strong>" para usá-lo como autor personalizado.
              </p>
            </div>
          ) : (
            filteredCategories.map((cat, idx) => (
              <div key={idx} className="p-1.5">
                <div className="px-2 py-1 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 bg-slate-100/70 rounded mb-1">
                  {getCategoryIcon(cat.category)}
                  {cat.category}
                </div>
                <div className="space-y-0.5">
                  {cat.items.map((item, itemIdx) => {
                    const isSelected = value.trim().toLowerCase() === item.trim().toLowerCase();
                    return (
                      <button
                        key={itemIdx}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-900 font-bold'
                            : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span className="truncate">{item}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
