import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage, Language } from '../utils/languageContext';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false, className = '' }) => {
  const { language, setLanguage, supportedLanguages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = supportedLanguages.find((l) => l.code === language) || supportedLanguages[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border border-[#E8DFC9] bg-white hover:bg-[#FAF7F0] text-[#1F4D3A] text-xs font-semibold shadow-2xs transition-all cursor-pointer"
        title="Trocar idioma / Change language"
        aria-expanded={isOpen}
      >
        <span className="text-base leading-none">{currentLang.flag}</span>
        {!compact && <span className="hidden sm:inline font-medium">{currentLang.name}</span>}
        <ChevronDown className={`w-3.5 h-3.5 text-[#6B8F6B] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#E8DFC9] shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 border-b border-[#F0EBE0] text-[10px] font-bold text-[#8C7E6A] uppercase tracking-wider flex items-center space-x-1">
            <Globe className="w-3 h-3 text-[#6B8F6B]" />
            <span>Selecionar Idioma</span>
          </div>

          <div className="py-1">
            {supportedLanguages.map((item) => {
              const isSelected = item.code === language;
              return (
                <button
                  key={item.code}
                  onClick={() => {
                    setLanguage(item.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#1F4D3A]/10 text-[#1F4D3A] font-bold'
                      : 'text-[#1F4D3A]/80 hover:bg-[#FAF7F0] hover:text-[#1F4D3A]'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-base leading-none">{item.flag}</span>
                    <span>{item.nativeName}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#1F4D3A]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
