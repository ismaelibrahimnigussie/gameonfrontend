import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

/**
 * Zero-Click Interactive Combobox / Search Dropdown
 * 
 * @param {Object|string|number} value - Selected option object or value string/id
 * @param {Array<Object>} options - Options list: [{ id, name, meta, badge, icon, disabled }]
 * @param {Function} onChange - Returns (selectedOptionObject, optionValue)
 */
export default function SearchableDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Hover or type to search...',
  disabled = false,
  isClearable = true,
  helperText = '',
  className = '',
  valueKey = 'id',
  labelKey = 'name',
}) {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const optionRefs = useRef([]);

  // Normalize options array into a standard object shape
  const normalizedOptions = useMemo(() => {
    return options.map((opt) => {
      if (typeof opt !== 'object' || opt === null) {
        return {
          raw: opt,
          value: opt,
          label: String(opt),
          meta: null,
          badge: null,
          icon: null,
          disabled: false,
        };
      }

      const val = opt[valueKey] ?? opt.value ?? opt.id;
      const lbl = opt[labelKey] ?? opt.label ?? opt.name ?? String(val);

      return {
        raw: opt,
        value: val,
        label: lbl,
        meta: opt.meta || opt.subtitle || null,
        badge: opt.badge || opt.status || null,
        icon: opt.icon || null,
        disabled: Boolean(opt.disabled),
      };
    });
  }, [options, valueKey, labelKey]);

  // Active option lookup
  const selectedOption = useMemo(() => {
    if (value === null || value === undefined || value === '') return null;
    const targetVal = typeof value === 'object' ? (value[valueKey] ?? value.value ?? value.id) : value;
    return normalizedOptions.find((opt) => String(opt.value) === String(targetVal)) || null;
  }, [value, normalizedOptions, valueKey]);

  // Synchronize text field when dropdown is closed
  useEffect(() => {
    if (!open) {
      setInputText(selectedOption ? selectedOption.label : '');
    }
  }, [selectedOption, open]);

  // Filter options based on query
  const filteredOptions = useMemo(() => {
    if (!open) return normalizedOptions;
    const q = inputText.trim().toLowerCase();
    if (!q) return normalizedOptions;

    return normalizedOptions.filter((opt) => {
      const labelMatch = opt.label.toLowerCase().includes(q);
      const metaMatch = opt.meta ? String(opt.meta).toLowerCase().includes(q) : false;
      return labelMatch || metaMatch;
    });
  }, [normalizedOptions, inputText, open]);

  // Reset highlight index on search
  useEffect(() => {
    setHighlightedIndex(0);
  }, [inputText]);

  // Scroll active option into view during keyboard navigation
  useEffect(() => {
    if (open && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [highlightedIndex, open]);

  const handleSelect = (option) => {
    if (option.disabled) return;
    onChange?.(option.raw, option.value);
    setInputText(option.label);
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.(null, null);
    setInputText('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!open) {
      setOpen(true);
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        setInputText(selectedOption ? selectedOption.label : '');
        break;

      case 'ArrowDown':
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1 < filteredOptions.length ? prev + 1 : prev));
        break;

      case 'ArrowUp':
        event.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : 0));
        break;

      case 'Enter':
        event.preventDefault();
        if (open && filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;

      case 'Tab':
        setOpen(false);
        setInputText(selectedOption ? selectedOption.label : '');
        break;

      default:
        break;
    }
  };

  // Hover Handler: Opens menu and focuses search automatically without clicking
  const handleMouseEnter = () => {
    if (!disabled) {
      setOpen(true);
      inputRef.current?.focus();
    }
  };

  // Close when mouse leaves container or click happens outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setInputText(selectedOption ? selectedOption.label : '');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedOption]);

  // Search text match highlight
  const renderHighlightedText = (text, query) => {
    if (!query || !text) return text;
    const parts = String(text).split(new RegExp(`(${query.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="text-indigo-400 font-semibold bg-indigo-500/10 rounded px-0.5">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div 
      ref={containerRef} 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setOpen(false)}
      className={`relative w-full text-xs select-none ${className}`}
    >
      {/* Field Label */}
      {label && (
        <label className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-300">
          <span>{label}</span>
          {selectedOption?.meta && !open && (
            <span className="text-[10px] text-slate-400 font-normal">
              {selectedOption.meta}
            </span>
          )}
        </label>
      )}

      {/* Borderless Fluid Container */}
      <div
        className={`relative flex h-9 w-full items-center justify-between gap-2.5 rounded-lg px-3 transition-all duration-150 ${
          open
            ? 'bg-slate-900 ring-1 ring-indigo-500/40 shadow-lg shadow-slate-950/50'
            : 'bg-slate-900/50 hover:bg-slate-900'
        } ${disabled ? 'cursor-not-allowed opacity-50 bg-slate-950' : ''}`}
      >
        {/* Search Icon & Seamless Input */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="shrink-0 transition-colors">
            {selectedOption?.icon ? (
              <span className="text-slate-200">{selectedOption.icon}</span>
            ) : (
              <Search size={14} className={`transition-colors ${open ? 'text-indigo-400' : 'text-slate-400'}`} />
            )}
          </span>

          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (!open) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent border-none text-xs text-slate-100 placeholder-slate-400 outline-none focus:outline-none focus:ring-0 font-medium cursor-pointer"
          />
        </div>

        {/* Selected Badge Indicator */}
        {selectedOption?.badge && !open && (
          <span className="shrink-0 rounded bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-medium text-slate-300">
            {selectedOption.badge}
          </span>
        )}

        {/* Clear Action & Dropdown Status Arrow */}
        <div className="flex shrink-0 items-center gap-1">
          {isClearable && (selectedOption || inputText) && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Clear selection"
            >
              <X size={13} />
            </button>
          )}

          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${open ? 'rotate-180 text-indigo-400' : 'text-slate-400'}`}
          />
        </div>
      </div>

      {/* Popover Menu */}
      {open && !disabled && (
        <div
          className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg bg-slate-900 shadow-xl shadow-slate-950/80 ring-1 ring-white/10 animate-in fade-in-50 duration-100"
          role="listbox"
        >
          <div className="max-h-52 overflow-y-auto p-1 space-y-0.5 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const isSelected = selectedOption && String(selectedOption.value) === String(option.value);
                const isHighlighted = index === highlightedIndex;

                return (
                  <button
                    key={`${option.value}-${index}`}
                    ref={(el) => (optionRefs.current[index] = el)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelect(option)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                      option.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                    } ${
                      isHighlighted 
                        ? 'bg-slate-800/80 text-slate-100' 
                        : 'text-slate-300 hover:bg-slate-800/40'
                    } ${
                      isSelected 
                        ? 'bg-indigo-950/50 text-white font-medium' 
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {/* Checkmark */}
                      <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                        {isSelected && <Check size={13} className="text-indigo-400" />}
                      </span>

                      {/* Custom Icon */}
                      {option.icon && (
                        <span className="shrink-0 text-slate-400">{option.icon}</span>
                      )}

                      {/* Label & Meta */}
                      <div className="truncate min-w-0 flex-1">
                        <span className="truncate">{renderHighlightedText(option.label, inputText)}</span>
                        {option.meta && (
                          <span className="ml-2 text-[10px] text-slate-400 font-normal">
                            {renderHighlightedText(option.meta, inputText)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Option Badge */}
                    {option.badge && (
                      <span className={`shrink-0 rounded px-1.5 py-0.2 text-[9px] font-mono ${
                        isSelected 
                          ? 'bg-indigo-500/20 text-indigo-300' 
                          : 'bg-slate-800/60 text-slate-400'
                      }`}>
                        {option.badge}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="py-4 text-center text-xs text-slate-400">
                No matching results
              </div>
            )}
          </div>
        </div>
      )}

      {/* Helper Text */}
      {helperText && (
        <p className="mt-1 text-[10px] text-slate-400">{helperText}</p>
      )}
    </div>
  );
}