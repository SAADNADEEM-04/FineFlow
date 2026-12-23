import { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useFineFlow } from '../context/FineFlowContext';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../data/categories';
import { getCurrencyInfo } from '../utils/format';
import CategoryIcon from './CategoryIcon';
import CustomSelect from './CustomSelect';

function BudgetModalContent({
  mode,
  budget,
  currency,
  closeBudgetModal,
  addBudget,
  updateBudget,
}) {
  const [category, setCategory] = useState(
    mode === 'edit' && budget ? budget.category : 'Shopping'
  );
  const [name, setName] = useState(
    mode === 'edit' && budget ? budget.name : getCategoryMeta('Shopping').fullLabel
  );
  const [limit, setLimit] = useState(
    mode === 'edit' && budget ? (budget.limit * currency.rate).toFixed(2) : ''
  );
  const [error, setError] = useState('');

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') closeBudgetModal();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeBudgetModal]);

  const categoryOptions = EXPENSE_CATEGORIES.map((c) => ({
    value: c,
    label: getCategoryMeta(c).fullLabel,
  }));

  const handleCategoryChange = (val) => {
    setCategory(val);
    setName(getCategoryMeta(val).fullLabel);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = parseFloat(limit);
    if (Number.isNaN(numeric) || numeric <= 0) {
      setError('Enter a valid monthly limit greater than 0');
      return;
    }
    const baseLimit = Math.round((numeric / currency.rate) * 100) / 100;
    if (mode === 'edit' && budget) {
      updateBudget(budget.id, {
        category,
        name: name.trim() || getCategoryMeta(category).fullLabel,
        limit: baseLimit,
      });
    } else {
      addBudget({
        category,
        name: name.trim() || getCategoryMeta(category).fullLabel,
        limit: baseLimit,
      });
    }
    closeBudgetModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px] ff-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeBudgetModal();
      }}
    >
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-[#E8ECF2] bg-white p-5 shadow-2xl ff-scale-in sm:p-6 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-white">
            {mode === 'edit' ? 'Edit Budget' : 'Create Budget'}
          </h2>
          <button
            type="button"
            onClick={closeBudgetModal}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
              Category
            </label>
            <CustomSelect
              fullWidth
              value={category}
              onChange={handleCategoryChange}
              options={categoryOptions}
              buttonClassName="py-2.5 text-[13.5px] font-normal"
              renderValue={(opt) => (
                <span className="flex items-center gap-2">
                  <CategoryIcon category={opt?.value || category} className="h-4 w-4 text-[#64748B]" />
                  <span>{opt?.label}</span>
                </span>
              )}
              renderOption={(opt) => (
                <span className="flex items-center gap-2">
                  <CategoryIcon category={opt.value} className="h-4 w-4 text-[#64748B]" />
                  <span>{opt.label}</span>
                </span>
              )}
            />
          </div>

          <div>
            <label htmlFor="budget-name" className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
              Budget Label
            </label>
            <input
              id="budget-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dining Out"
              className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="budget-limit" className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
              Monthly Limit ({currency.symbol})
            </label>
            <div className="flex overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white focus-within:border-[#2F6FED] focus-within:ring-2 focus-within:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80">
              <span className="flex min-w-[48px] items-center justify-center border-r border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[15px] font-medium text-[#64748B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                {currency.symbol}
              </span>
              <input
                id="budget-limit"
                type="number"
                step="0.01"
                min="0"
                placeholder="500.00"
                value={limit}
                onChange={(e) => {
                  setLimit(e.target.value);
                  if (error) setError('');
                }}
                className="w-full bg-transparent px-3.5 py-2.5 text-[19px] font-semibold tabular-nums text-[#0F172A] placeholder:text-[#CBD5E1] focus:outline-none dark:text-white"
              />
            </div>
            {error && <p className="mt-1 text-[12px] text-rose-500">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeBudgetModal}
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#334155] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#2F6FED] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-sm shadow-blue-500/20 hover:bg-[#245BD1] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {mode === 'edit' ? 'Save Changes' : 'Create Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BudgetModal() {
  const { budgetModal, closeBudgetModal, addBudget, updateBudget, preferences } = useFineFlow();
  const { isOpen, mode, budget } = budgetModal;
  if (!isOpen) return null;

  const currency = getCurrencyInfo(preferences.currency);
  const modalKey = mode === 'edit' && budget ? `edit-${budget.id}-${currency.code}` : `add-${currency.code}`;

  return (
    <BudgetModalContent
      key={modalKey}
      mode={mode}
      budget={budget}
      currency={currency}
      closeBudgetModal={closeBudgetModal}
      addBudget={addBudget}
      updateBudget={updateBudget}
    />
  );
}
