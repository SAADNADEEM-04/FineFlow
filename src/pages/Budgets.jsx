import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Calendar,
  ListFilter,
  Plus,
  Target,
  Wallet,
  PieChart as PieChartIcon,
  MoreHorizontal,
  AlertTriangle,
  AlertCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import CustomSelect from '../components/CustomSelect';
import CategoryIcon from '../components/CategoryIcon';
import ConfirmDialog from '../components/ConfirmDialog';
import { useFineFlow } from '../context/FineFlowContext';
import { AVAILABLE_MONTHS, DEFAULT_MONTH } from '../data/seedData';
import { getCategoryMeta } from '../data/categories';
import {
  formatCurrency,
  formatMonthNameOnly,
  formatMonthShort,
  getDaysLeftInCycle,
  getMonthKey,
} from '../utils/format';

export default function Budgets() {
  const { openSidebar } = useOutletContext();
  const {
    transactions,
    budgets,
    preferences,
    openAddBudgetModal,
    openEditBudgetModal,
    deleteBudget,
  } = useFineFlow();

  const [selectedMonth, setSelectedMonth] = useState(DEFAULT_MONTH);
  const [statusFilter, setStatusFilter] = useState('All');
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpenId(null);
      }
    }
    if (menuOpenId) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpenId]);

  const monthOptions = AVAILABLE_MONTHS.map((mk) => ({
    value: mk,
    label:
      mk === DEFAULT_MONTH
        ? `This Month (${formatMonthShort(mk)} 2026)`
        : `${formatMonthShort(mk)} 2026`,
  }));

  const statusOptions = [
    { value: 'All', label: 'All Budgets' },
    { value: 'On track', label: 'On track' },
    { value: 'Near Limit', label: 'Near Limit' },
    { value: 'Over Budget', label: 'Over Budget' },
  ];

  const enrichedBudgets = useMemo(() => {
    const monthExpenses = transactions.filter(
      (t) => getMonthKey(t.date) === selectedMonth && t.type === 'Expense'
    );

    return budgets.map((b) => {
      const spent = monthExpenses
        .filter((t) => t.category === b.category)
        .reduce((s, t) => s + t.amount, 0);
      const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
      const diff = b.limit - spent;

      let status = 'On track';
      let barColor = b.category === 'Shopping' ? '#14B8A6' : '#2F6FED';
      if (pct > 100) {
        status = 'Over Budget';
        barColor = '#EF4444';
      } else if (pct > 85) {
        status = 'Near Limit';
        barColor = '#F59E0B';
      }

      return {
        ...b,
        spent: Math.round(spent * 100) / 100,
        pct,
        diff: Math.round(diff * 100) / 100,
        status,
        barColor,
        meta: getCategoryMeta(b.category),
      };
    });
  }, [transactions, budgets, selectedMonth]);

  const filteredBudgets = enrichedBudgets.filter(
    (b) => statusFilter === 'All' || b.status === statusFilter
  );

  const totalBudget = enrichedBudgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = enrichedBudgets.reduce((s, b) => s + b.spent, 0);
  const remainingTotal = totalBudget - totalSpent;
  const totalPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const remainingPct = totalBudget > 0 ? (remainingTotal / totalBudget) * 100 : 0;
  const daysLeft = getDaysLeftInCycle(selectedMonth);

  return (
    <div>
      <PageHeader
        title="Budgets"
        subtitle="Set monthly limits and track category spending"
        onMenuClick={openSidebar}
        actions={
          <>
            <CustomSelect
              value={selectedMonth}
              onChange={setSelectedMonth}
              options={monthOptions}
              icon={Calendar}
              buttonClassName="h-[38px]"
            />
            <CustomSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={statusOptions}
              icon={ListFilter}
              buttonClassName="h-[38px]"
            />
            <button
              type="button"
              onClick={openAddBudgetModal}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#2F6FED] px-4 text-[13px] font-medium text-white shadow-sm shadow-blue-500/20 transition-colors hover:bg-[#245BD1] cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              Create Budget
            </button>
          </>
        }
      />

      {/* Overview Card */}
      <section className="ff-card p-6">
        <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
          {formatMonthNameOnly(selectedMonth)} Budget Overview
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* Total Monthly Budget */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] dark:bg-slate-800 dark:text-slate-300">
              <Target className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400">
                Total Monthly Budget
              </p>
              <p className="mt-0.5 text-[24px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
                {formatCurrency(totalBudget, preferences.currency)}
              </p>
            </div>
          </div>

          {/* Total Spent */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] dark:bg-slate-800 dark:text-slate-300">
              <Wallet className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400">
                Total Spent
              </p>
              <p className="mt-0.5 text-[24px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
                {formatCurrency(totalSpent, preferences.currency)}
              </p>
            </div>
          </div>

          {/* Remaining Balance */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] dark:bg-slate-800 dark:text-slate-300">
              <PieChartIcon className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400">
                Remaining Balance
              </p>
              <p className="mt-0.5 text-[24px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
                {formatCurrency(remainingTotal, preferences.currency)}
              </p>
              <p
                className={`mt-0.5 text-[12px] font-semibold tabular-nums ${
                  remainingTotal >= 0
                    ? 'text-[#15803D] dark:text-emerald-400'
                    : 'text-[#DC2626] dark:text-rose-400'
                }`}
              >
                {remainingTotal >= 0
                  ? `+${remainingPct.toFixed(1)}% left`
                  : `${remainingPct.toFixed(1)}% over`}
              </p>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="h-3 w-full overflow-hidden rounded-full bg-[#EEF2F7] dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalPct > 100 ? 'bg-rose-500' : 'bg-[#2F6FED]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, totalPct))}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#64748B] dark:text-slate-400">
            <span className="tabular-nums">
              {totalPct.toFixed(1)}% of total budget spent (
              {formatCurrency(totalSpent, preferences.currency)} of{' '}
              {formatCurrency(totalBudget, preferences.currency)}) —{' '}
              {remainingTotal >= 0
                ? `${formatCurrency(remainingTotal, preferences.currency)} remaining`
                : `${formatCurrency(Math.abs(remainingTotal), preferences.currency)} over budget`}
            </span>
            <span>
              {daysLeft > 0 ? `${daysLeft} days left in cycle` : 'Billing cycle completed'}
            </span>
          </div>
        </div>
      </section>

      {/* Budget Category Cards Grid */}
      <section className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2" ref={menuContainerRef}>
        {filteredBudgets.length === 0 ? (
          <div className="ff-card col-span-full p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
            No budgets match the selected filter.
          </div>
        ) : (
          filteredBudgets.map((b) => {
            const isOver = b.status === 'Over Budget';
            const isNear = b.status === 'Near Limit';

            return (
              <div
                key={b.id}
                className="ff-card relative p-5 transition-shadow hover:shadow-md sm:p-6"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${b.meta.iconBg} ${b.meta.iconText}`}
                    >
                      <CategoryIcon category={b.category} className="h-[18px] w-[18px]" />
                    </div>
                    <h3 className="truncate text-[15.5px] font-semibold text-[#0F172A] dark:text-white">
                      {b.name}
                    </h3>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuOpenId((prev) => (prev === b.id ? null : b.id))}
                      className="rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-slate-100 hover:text-[#475569] dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      aria-label={`Budget options for ${b.name}`}
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>

                    {menuOpenId === b.id && (
                      <div className="absolute right-0 z-30 mt-1 w-36 rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-lg ff-scale-in dark:border-slate-700 dark:bg-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            openEditBudgetModal(b);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#334155] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/60 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit Budget
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            setDeleteTarget(b);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Amounts & % Used */}
                <div className="mt-5 flex items-baseline justify-between gap-2">
                  <div className="tabular-nums">
                    <span className="text-[22px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-white">
                      {formatCurrency(b.spent, preferences.currency)}
                    </span>
                    <span className="ml-1.5 text-[14px] text-[#64748B] dark:text-slate-400">
                      / {formatCurrency(b.limit, preferences.currency)}
                    </span>
                  </div>
                  <span className="text-[12.5px] font-medium tabular-nums text-[#64748B] dark:text-slate-400">
                    {b.pct}% used
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EEF2F7] dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(0, b.pct))}%`,
                      backgroundColor: b.barColor,
                    }}
                  />
                </div>

                {/* Footer Status Row */}
                <div className="mt-3.5 flex items-center justify-between gap-2 text-[12.5px]">
                  <span
                    className={`font-medium tabular-nums ${
                      isOver
                        ? 'text-[#DC2626] dark:text-rose-400'
                        : isNear
                        ? 'text-[#C26B08] dark:text-amber-400'
                        : 'text-[#15803D] dark:text-emerald-400'
                    }`}
                  >
                    {isOver
                      ? `Over budget by ${formatCurrency(Math.abs(b.diff), preferences.currency)}`
                      : `Remaining: ${formatCurrency(b.diff, preferences.currency)}`}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                      isOver
                        ? 'bg-[#FEE7E7] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-300'
                        : isNear
                        ? 'bg-[#FEF3D6] text-[#C26B08] dark:bg-amber-500/15 dark:text-amber-300'
                        : 'bg-[#E1F7F1] text-[#0E8F74] dark:bg-teal-500/15 dark:text-teal-300'
                    }`}
                  >
                    {isOver && <AlertCircle className="h-3.5 w-3.5" />}
                    {isNear && <AlertTriangle className="h-3.5 w-3.5" />}
                    {b.status}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Budget"
        message={
          deleteTarget
            ? `Are you sure you want to remove the "${deleteTarget.name}" budget limit? Your transactions will not be deleted.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteBudget(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
