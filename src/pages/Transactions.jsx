import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Search,
  Calendar,
  Tag,
  Filter,
  Download,
  Pencil,
  Trash2,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import CustomSelect from '../components/CustomSelect';
import CategoryBadge from '../components/CategoryBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { useFineFlow } from '../context/FineFlowContext';
import { AVAILABLE_MONTHS, DEFAULT_MONTH } from '../data/seedData';
import { ALL_CATEGORIES, getCategoryMeta } from '../data/categories';
import {
  exportTransactionsToCSV,
  formatCurrency,
  formatDisplayDate,
  formatMonthShort,
  getMonthKey,
} from '../utils/format';

function buildPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, '...', total];
  if (current >= total - 3) return [1, '...', total - 3, total - 2, total - 1, total];
  return [1, '...', current - 1, current, current + 1, '...', total];
}

export default function Transactions() {
  const { openSidebar } = useOutletContext();
  const {
    transactions,
    preferences,
    openAddTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
    showToast,
  } = useFineFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const dateRangeOptions = [
    { value: 'All', label: 'All Months' },
    { value: DEFAULT_MONTH, label: 'This Month (Dec)' },
    { value: 'Last3', label: 'Last 3 Months' },
    ...AVAILABLE_MONTHS.slice(1).map((mk) => ({
      value: mk,
      label: `${formatMonthShort(mk)} 2026`,
    })),
  ];

  const categoryOptions = [
    { value: 'All', label: 'All Categories' },
    ...ALL_CATEGORIES.map((c) => ({ value: c, label: getCategoryMeta(c).label })),
  ];

  const typeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'Expense', label: 'Expense' },
    { value: 'Income', label: 'Income' },
  ];

  const pageSizeOptions = [
    { value: 10, label: 'Show 10 per page' },
    { value: 20, label: 'Show 20 per page' },
    { value: 50, label: 'Show 50 per page' },
  ];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const last3Set = new Set(AVAILABLE_MONTHS.slice(0, 3));
    return transactions.filter((t) => {
      if (dateRange === 'Last3') {
        if (!last3Set.has(getMonthKey(t.date))) return false;
      } else if (dateRange !== 'All') {
        if (getMonthKey(t.date) !== dateRange) return false;
      }
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (typeFilter !== 'All' && t.type !== typeFilter) return false;
      if (q) {
        const hay = `${t.description} ${t.category} ${t.type} ${t.paymentMethod || ''} ${
          t.notes || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, dateRange, categoryFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + pageSize);
  const showingFrom = filtered.length === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + pageSize, filtered.length);

  const pageNumbers = buildPageNumbers(safePage, totalPages);

  const handleExport = () => {
    if (filtered.length === 0) {
      showToast('No transactions to export', 'info');
      return;
    }
    exportTransactionsToCSV(filtered, preferences.currency);
    showToast(`Exported ${filtered.length} transactions to CSV`);
  };

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Manage and filter all your income and expenses"
        onMenuClick={openSidebar}
        actions={
          <button
            type="button"
            onClick={openAddTransactionModal}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#2F6FED] px-4 text-[13px] font-medium text-white shadow-sm shadow-blue-500/20 transition-colors hover:bg-[#245BD1] cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Add Transaction
          </button>
        }
      />

      {/* Filter Bar */}
      <section className="ff-card mb-5 flex flex-col gap-3 p-3.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search transactions, merchants..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="h-[38px] w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2F6FED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            />
          </div>

          <CustomSelect
            value={dateRange}
            onChange={(v) => {
              setDateRange(v);
              setCurrentPage(1);
            }}
            options={dateRangeOptions}
            icon={Calendar}
            prefix="Date Range:"
            buttonClassName="h-[38px]"
          />

          <CustomSelect
            value={categoryFilter}
            onChange={(v) => {
              setCategoryFilter(v);
              setCurrentPage(1);
            }}
            options={categoryOptions}
            icon={Tag}
            prefix="Category:"
            buttonClassName="h-[38px]"
          />

          <CustomSelect
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v);
              setCurrentPage(1);
            }}
            options={typeOptions}
            icon={Filter}
            prefix="Type:"
            buttonClassName="h-[38px]"
          />
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-[38px] shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#475569] dark:text-slate-300" />
          Export CSV
        </button>
      </section>

      {/* Main Transactions Table */}
      <section className="ff-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 py-4 sm:px-6 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              All Transactions
            </h2>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-[#64748B] dark:bg-slate-800 dark:text-slate-300">
              {filtered.length} total
            </span>
          </div>

          {(searchQuery || dateRange !== 'All' || categoryFilter !== 'All' || typeFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDateRange('All');
                setCategoryFilter('All');
                setTypeFilter('All');
                setCurrentPage(1);
              }}
              className="text-[12.5px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F1F5F9] bg-[#F8FAFC]/80 text-[12px] font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="py-3 pl-6 pr-4 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="py-3 pl-4 pr-6 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[13.5px] dark:divide-slate-800/80">
              {pageItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[13.5px] text-[#64748B] dark:text-slate-400"
                  >
                    No transactions found matching your search or filter criteria.
                  </td>
                </tr>
              ) : (
                pageItems.map((tx) => {
                  const isExpense = tx.type === 'Expense';
                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                    >
                      <td className="ff-table-cell whitespace-nowrap pl-6 pr-4 text-[#475569] tabular-nums dark:text-slate-300">
                        {formatDisplayDate(tx.date, preferences.dateFormat)}
                      </td>
                      <td className="ff-table-cell px-4">
                        <span className="font-medium text-[#0F172A] dark:text-slate-100">
                          {tx.description}
                        </span>
                      </td>
                      <td className="ff-table-cell px-4">
                        <CategoryBadge category={tx.category} />
                      </td>
                      <td className="ff-table-cell px-4 text-[#475569] dark:text-slate-300">
                        {tx.type}
                      </td>
                      <td
                        className={`ff-table-cell whitespace-nowrap px-4 text-right font-semibold tabular-nums ${
                          isExpense
                            ? 'text-[#DC2626] dark:text-rose-400'
                            : 'text-[#15803D] dark:text-emerald-400'
                        }`}
                      >
                        {isExpense ? '-' : '+'}
                        {formatCurrency(tx.amount, preferences.currency)}
                      </td>
                      <td className="ff-table-cell whitespace-nowrap pl-4 pr-6 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditTransactionModal(tx)}
                            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-blue-50 hover:text-[#2F6FED] dark:text-slate-400 dark:hover:bg-blue-500/15 dark:hover:text-blue-400 cursor-pointer"
                            aria-label={`Edit ${tx.description}`}
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tx)}
                            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
                            aria-label={`Delete ${tx.description}`}
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col gap-3 border-t border-[#F1F5F9] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#64748B] dark:text-slate-400">
            <span className="tabular-nums">
              Showing {showingFrom}–{showingTo} of {filtered.length} transactions
            </span>
            <CustomSelect
              value={pageSize}
              onChange={(val) => {
                setPageSize(val);
                setCurrentPage(1);
              }}
              options={pageSizeOptions}
              buttonClassName="py-1.5 text-[12.5px]"
              menuAlign="left"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              Previous
            </button>

            {pageNumbers.map((num, idx) =>
              num === '...' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-[13px] text-[#94A3B8] select-none"
                >
                  ...
                </span>
              ) : (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCurrentPage(num)}
                  className={`h-8 min-w-[32px] rounded-lg px-2 text-[13px] font-medium tabular-nums transition-colors cursor-pointer ${
                    num === safePage
                      ? 'bg-[#2F6FED] text-white shadow-xs'
                      : 'text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {num}
                </button>
              )
            )}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount,
                preferences.currency
              )})? This action cannot be undone.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTransaction(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
