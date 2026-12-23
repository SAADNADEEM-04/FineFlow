import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options,
  icon: Icon,
  prefix,
  placeholder = 'Select...',
  className = '',
  buttonClassName = '',
  menuAlign = 'left',
  fullWidth = false,
  renderOption,
  renderValue,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center justify-between gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] font-medium text-[#1E293B] transition-colors hover:border-[#CBD5E1] hover:bg-slate-50 focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800 cursor-pointer ${
          fullWidth ? 'w-full' : ''
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 truncate">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-[#64748B] dark:text-slate-400" />}
          {prefix && (
            <span className="text-[#64748B] font-normal dark:text-slate-400">{prefix}</span>
          )}
          <span className="truncate">
            {renderValue
              ? renderValue(selected)
              : selected?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-150 dark:text-slate-400 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-40 mt-1.5 min-w-[180px] rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-lg shadow-slate-900/8 ff-scale-in dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/40 ${
            fullWidth ? 'w-full' : ''
          } ${menuAlign === 'right' ? 'right-0' : 'left-0'}`}
          role="listbox"
        >
          <div className="max-h-60 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEF4FF] font-medium text-[#2F6FED] dark:bg-blue-500/15 dark:text-blue-400'
                      : 'text-[#334155] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    {renderOption ? renderOption(opt) : opt.label}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
