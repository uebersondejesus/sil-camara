import React, { useState, useRef, useEffect } from 'react';
import { Building, Search, ChevronDown, Check, Building2, Landmark, Shield } from 'lucide-react';
import { DEFAULT_DEPARTMENTS, DepartmentCategory } from '../data/authorsAndDepartments';

interface DepartmentComboboxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export const DepartmentCombobox: React.FC<DepartmentComboboxProps> = ({
  value,
  onChange,
  placeholder = 'Selecione ou digite o Departamento Destino...',
  required = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const categories = DEFAULT_DEPARTMENTS;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (deptName: string) => {
    onChange(deptName);
    setSearchTerm('');
    setIsOpen(false);
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('Legislativo')) return <Building2 className="w-3.5 h-3.5 text-blue-600" />;
    if (category.includes('Executivo')) return <Landmark className="w-3.5 h-3.5 text-amber-600" />;
    return <Shield className="w-3.5 h-3.5 text-emerald-600" />;
  };

  const filteredCategories = categories.map(cat => {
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
          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-9 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
        />
        <Building className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown List */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
          <div className="p-2 bg-slate-50 border-b border-slate-200 sticky top-0 z-10 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar departamento, comissão, secretaria..."
              className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              autoFocus
            />
          </div>

          {filteredCategories.length === 0 ? (
            <div className="p-4 text-center text-slate-500">
              <p className="font-semibold text-slate-700">Nenhum departamento encontrado.</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Você pode continuar digitando "<strong className="text-slate-800">{value}</strong>" para usá-lo como departamento customizado.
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
                            ? 'bg-emerald-50 text-emerald-900 font-bold'
                            : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span className="truncate">{item}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-2" />}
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
