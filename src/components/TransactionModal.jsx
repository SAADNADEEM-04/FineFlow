import { useEffect, useState } from 'react';
import {
  X,
  TrendingDown,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useFineFlow } from '../context/FineFlowContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  TRANSACTION_STATUSES,
  getCategoryMeta,
} from '../data/categories';
import { getCurrencyInfo } from '../utils/format';
import CategoryIcon from './CategoryIcon';
import CustomSelect from './CustomSelect';

const EMPTY_FORM = {
  type: 'Expense',
  amount: '',
  description: '',
  category: 'Food',
  date: '2026-12-21',
  paymentMethod: 'Credit Card (Visa)',
  status: 'Completed',
  notes: '',
};

function buildInitialForm(mode, transaction, currencyRate) {
  if (mode === 'edit' && transaction) {
    return {
      type: transaction.type,
      amount: (transaction.amount * currencyRate).toFixed(2),
      description: transaction.description,
      category: transaction.category,
      date: transaction.date,
      paymentMethod: transaction.paymentMethod || 'Credit Card (Visa)',
      status: transaction.status || 'Completed',
      notes: transaction.notes || '',
    };
  }
  return { ...EMPTY_FORM };
}

function TransactionModalContent({
  mode,
  transaction,
  currency,
  closeTransactionModal,
  addTransaction,
  updateTransaction,
}) {
  const [form, setForm] = useState(() => buildInitialForm(mode, transaction, currency.rate));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') closeTransactionModal();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeTransactionModal]);

  const isIncome = form.type === 'Income';
  const categoryList = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const categoryOptions = categoryList.map((cat) => ({
    value: cat,
    label: cat === 'Income' ? 'Other Income' : getCategoryMeta(cat).label,
  }));

  const paymentOptions = PAYMENT_METHODS.map((pm) => ({ value: pm, label: pm }));
  const statusOptions = TRANSACTION_STATUSES.map((s) => ({
    value: s.value,
    label: s.value,
    dotColor: s.dotColor,
  }));

  const handleTypeChange = (nextType) => {
    setForm((prev) => {
      const nextIsIncome = nextType === 'Income';
      const nextCategory = nextIsIncome
        ? INCOME_CATEGORIES.includes(prev.category)
          ? prev.category
          : 'Salary'
        : EXPENSE_CATEGORIES.includes(prev.category)
        ? prev.category
        : 'Food';

      let nextPaymentMethod = prev.paymentMethod;
      if (mode === 'add') {
        if (nextIsIncome && prev.paymentMethod === 'Credit Card (Visa)') {
          nextPaymentMethod = 'Bank Transfer';
        } else if (!nextIsIncome && prev.paymentMethod === 'Bank Transfer') {
          nextPaymentMethod = 'Credit Card (Visa)';
        }
      }

      return {
        ...prev,
        type: nextType,
        category: nextCategory,
        paymentMethod: nextPaymentMethod,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const numericAmount = parseFloat(form.amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Description is required';
    }
    if (!form.date) {
      nextErrors.date = 'Date is required';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    // Store internally in base USD currency
    const baseAmount = numericAmount / currency.rate;
    const payload = {
      type: form.type,
      amount: baseAmount,
      description: form.description.trim(),
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
      status: form.status,
      notes: form.notes.trim(),
    };

    if (mode === 'edit' && transaction) {
      updateTransaction(transaction.id, payload);
    } else {
      addTransaction(payload);
    }
    closeTransactionModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px] ff-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeTransactionModal();
      }}
    >
      <div
        className="max-h-[calc(100vh-2rem)] w-full max-w-[496px] overflow-y-auto rounded-2xl border border-[#E8ECF2] bg-white p-5 shadow-2xl shadow-slate-900/15 ff-scale-in sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            id="tx-modal-title"
            className="text-[19px] font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-white"
          >
            {mode === 'edit' ? 'Edit Transaction' : 'Add New Transaction'}
          </h2>
          <button
            type="button"
            onClick={closeTransactionModal}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Transaction Type Segmented Control */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 rounded-[10px] bg-[#F1F5F9] p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleTypeChange('Expense')}
                className={`flex items-center justify-center gap-2 rounded-[8px] py-2 text-[13.5px] font-medium transition-all cursor-pointer ${
                  form.type === 'Expense'
                    ? 'bg-[#FDE8E8] text-[#DC2626] shadow-xs dark:bg-rose-500/20 dark:text-rose-300'
                    : 'text-[#64748B] hover:text-[#334155] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <TrendingDown className="h-4 w-4" />
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('Income')}
                className={`flex items-center justify-center gap-2 rounded-[8px] py-2 text-[13.5px] font-medium transition-all cursor-pointer ${
                  form.type === 'Income'
                    ? 'bg-[#E3F9EC] text-[#15803D] shadow-xs dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'text-[#64748B] hover:text-[#334155] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                Income
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
            >
              Amount ({currency.symbol})
            </label>
            <div
              className={`flex overflow-hidden rounded-[10px] border bg-white transition-all focus-within:ring-2 dark:bg-slate-800/80 ${
                errors.amount
                  ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/15'
                  : 'border-[#E2E8F0] focus-within:border-[#2F6FED] focus-within:ring-blue-500/15 dark:border-slate-700'
              }`}
            >
              <span className="flex min-w-[48px] items-center justify-center border-r border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[16px] font-medium text-[#64748B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                {currency.symbol}
              </span>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0"
                placeholder={isIncome ? '5200.00' : '142.50'}
                value={form.amount}
                onChange={(e) => {
                  setForm((p) => ({ ...p, amount: e.target.value }));
                  if (errors.amount) setErrors((p) => ({ ...p, amount: undefined }));
                }}
                className="w-full bg-transparent px-3.5 py-2.5 text-[21px] font-semibold tabular-nums text-[#0F172A] placeholder:text-[#CBD5E1] focus:outline-none dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-[12px] text-rose-500">{errors.amount}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="tx-desc"
              className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
            >
              Description / Title
            </label>
            <input
              id="tx-desc"
              type="text"
              placeholder={isIncome ? 'Acme Corp - Monthly Salary' : 'Whole Foods Market'}
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
              }}
              className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 ${
                errors.description
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#E2E8F0] focus:border-[#2F6FED] focus:ring-blue-500/15 dark:border-slate-700'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-[12px] text-rose-500">{errors.description}</p>
            )}
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
                {isIncome ? 'Income Source' : 'Category'}
              </label>
              <CustomSelect
                fullWidth
                value={form.category}
                onChange={(val) => setForm((p) => ({ ...p, category: val }))}
                options={categoryOptions}
                buttonClassName="py-2.5 text-[13.5px] font-normal"
                renderValue={(opt) => (
                  <span className="flex items-center gap-2">
                    <CategoryIcon
                      category={opt?.value || form.category}
                      className="h-4 w-4 text-[#64748B] dark:text-slate-400"
                    />
                    <span>{opt?.label}</span>
                  </span>
                )}
                renderOption={(opt) => (
                  <span className="flex items-center gap-2">
                    <CategoryIcon
                      category={opt.value}
                      className="h-4 w-4 text-[#64748B] dark:text-slate-400"
                    />
                    <span>{opt.label}</span>
                  </span>
                )}
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
              >
                Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
                <input
                  id="tx-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white py-2.5 pl-9 pr-3 text-[13.5px] text-[#1E293B] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Payment Method & Status */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
                {isIncome ? 'Deposit Method' : 'Payment Method'}
              </label>
              <CustomSelect
                fullWidth
                icon={CreditCard}
                value={form.paymentMethod}
                onChange={(val) => setForm((p) => ({ ...p, paymentMethod: val }))}
                options={paymentOptions}
                buttonClassName="py-2.5 text-[13.5px] font-normal"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
                Status
              </label>
              <CustomSelect
                fullWidth
                value={form.status}
                onChange={(val) => setForm((p) => ({ ...p, status: val }))}
                options={statusOptions}
                buttonClassName="py-2.5 text-[13.5px] font-normal"
                renderValue={(opt) => (
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${opt?.dotColor || 'bg-emerald-500'}`} />
                    <span>{opt?.label}</span>
                  </span>
                )}
                renderOption={(opt) => (
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${opt.dotColor}`} />
                    <span>{opt.label}</span>
                  </span>
                )}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="tx-notes"
              className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
            >
              Notes (Optional)
            </label>
            <textarea
              id="tx-notes"
              rows={3}
              placeholder={
                isIncome
                  ? 'Monthly payroll, freelance client invoice, or dividend notes...'
                  : 'Weekly grocery shopping and household items...'
              }
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full resize-none rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeTransactionModal}
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#334155] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#2F6FED] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-sm shadow-blue-500/20 transition-colors hover:bg-[#245BD1] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {mode === 'edit' ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TransactionModal() {
  const {
    transactionModal,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
    preferences,
  } = useFineFlow();

  const { isOpen, mode, transaction } = transactionModal;
  if (!isOpen) return null;

  const currency = getCurrencyInfo(preferences.currency);
  const modalKey =
    mode === 'edit' && transaction
      ? `edit-${transaction.id}-${currency.code}`
      : `add-${currency.code}`;

  return (
    <TransactionModalContent
      key={modalKey}
      mode={mode}
      transaction={transaction}
      currency={currency}
      closeTransactionModal={closeTransactionModal}
      addTransaction={addTransaction}
      updateTransaction={updateTransaction}
    />
  );
}
