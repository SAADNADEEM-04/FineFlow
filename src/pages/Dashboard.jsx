import { useMemo, useState, useRef, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Calendar,
  ListFilter,
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import CustomSelect from '../components/CustomSelect';
import Sparkline from '../components/Sparkline';
import CategoryBadge from '../components/CategoryBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { useFineFlow } from '../context/FineFlowContext';
import {
  AVAILABLE_MONTHS,
  DEFAULT_MONTH,
  OPENING_BALANCE_OFFSET,
} from '../data/seedData';
import { ALL_CATEGORIES, EXPENSE_CATEGORIES, getCategoryMeta } from '../data/categories';
import {
  formatCurrency,
  formatCurrencyCompactAxis,
  formatDisplayDate,
  formatMonthShort,
  getMonthKey,
} from '../utils/format';

const RADIAN = Math.PI / 180;

function renderDonutLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.06) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.52;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="#FFFFFF"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-[11px] font-semibold"
    >
      {`${Math.round(percent * 100)}%`}
    </text>
  );
}

function BarTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#E8ECF2] bg-white px-3.5 py-2.5 text-[12.5px] shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1.5 font-semibold text-[#0F172A] dark:text-white">{label} 2026</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-5 py-0.5">
          <span className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}:
          </span>
          <span className="font-semibold tabular-nums text-[#0F172A] dark:text-white">
            {formatCurrency(entry.value, currency)}
          </span>
        </div>
      ))}
    </div>
  );
}

function DonutTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#E8ECF2] bg-white px-3 py-2 text-[12.5px] shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span className="font-semibold text-[#0F172A] dark:text-white">{item.name}</span>
      </div>
      <p className="mt-0.5 tabular-nums text-[#475569] dark:text-slate-300">
        {formatCurrency(item.value, currency)} ({item.percentLabel}%)
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { openSidebar } = useOutletContext();
  const {
    transactions,
    preferences,
    openAddTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
  } = useFineFlow();

  const [selectedMonth, setSelectedMonth] = useState(DEFAULT_MONTH);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickTypeFilter, setQuickTypeFilter] = useState('All');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const filterBtnRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (filterBtnRef.current && !filterBtnRef.current.contains(e.target)) {
        setFilterMenuOpen(false);
      }
    }
    if (filterMenuOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [filterMenuOpen]);

  const monthOptions = AVAILABLE_MONTHS.map((mk) => ({
    value: mk,
    label:
      mk === DEFAULT_MONTH
        ? `This Month (${formatMonthShort(mk)} 2026)`
        : `${formatMonthShort(mk)} 2026`,
  }));

  const categoryOptions = [
    { value: 'All', label: 'All Categories' },
    ...ALL_CATEGORIES.map((c) => ({ value: c, label: getCategoryMeta(c).label })),
  ];

  // Chronological monthly series (Jul - Dec 2026)
  const monthlySeries = useMemo(() => {
    const asc = [...AVAILABLE_MONTHS].reverse();
    return asc.reduce((acc, mk) => {
      const prevBalance =
        acc.length > 0 ? acc[acc.length - 1].balanceRaw : OPENING_BALANCE_OFFSET;
      const monthTx = transactions.filter(
        (t) =>
          getMonthKey(t.date) === mk &&
          (selectedCategory === 'All' || t.category === selectedCategory)
      );
      const fullMonthTx = transactions.filter((t) => getMonthKey(t.date) === mk);
      const fullIncome = fullMonthTx
        .filter((t) => t.type === 'Income')
        .reduce((s, t) => s + t.amount, 0);
      const fullExpenses = fullMonthTx
        .filter((t) => t.type === 'Expense')
        .reduce((s, t) => s + t.amount, 0);
      const balanceRaw = prevBalance + fullIncome - fullExpenses;

      const income = monthTx
        .filter((t) => t.type === 'Income')
        .reduce((s, t) => s + t.amount, 0);
      const expenses = monthTx
        .filter((t) => t.type === 'Expense')
        .reduce((s, t) => s + t.amount, 0);
      const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

      acc.push({
        monthKey: mk,
        month: formatMonthShort(mk),
        income: Math.round(income * 100) / 100,
        expenses: Math.round(expenses * 100) / 100,
        fullIncome,
        fullExpenses,
        balanceRaw,
        balance: Math.round(balanceRaw * 100) / 100,
        savingsRate: Math.round(savingsRate * 10) / 10,
      });
      return acc;
    }, []);
  }, [transactions, selectedCategory]);

  const currentIdx = monthlySeries.findIndex((m) => m.monthKey === selectedMonth);
  const currentStats = monthlySeries[currentIdx] || monthlySeries[monthlySeries.length - 1];
  const prevStats = currentIdx > 0 ? monthlySeries[currentIdx - 1] : null;

  const pctChange = (curr, prev) => {
    if (!prev || prev === 0) return 0;
    return ((curr - prev) / prev) * 100;
  };

  // KPI computations
  const balanceVal = currentStats.balance;
  const incomeVal = selectedCategory === 'All' ? currentStats.fullIncome : currentStats.income;
  const expenseVal =
    selectedCategory === 'All' ? currentStats.fullExpenses : currentStats.expenses;
  const savingsRateVal =
    currentStats.fullIncome > 0
      ? ((currentStats.fullIncome - currentStats.fullExpenses) / currentStats.fullIncome) * 100
      : 0;

  const prevSavingsRateVal =
    prevStats && prevStats.fullIncome > 0
      ? ((prevStats.fullIncome - prevStats.fullExpenses) / prevStats.fullIncome) * 100
      : 0;

  // On default December view with no category filter, balance delta vs Nov = +4.2% style honest calc
  const balanceDelta = prevStats ? pctChange(balanceVal, prevStats.balance) : 0;
  const incomeDelta = prevStats
    ? pctChange(
        incomeVal,
        selectedCategory === 'All' ? prevStats.fullIncome : prevStats.income
      )
    : 0;
  const expenseDelta = prevStats
    ? pctChange(
        expenseVal,
        selectedCategory === 'All' ? prevStats.fullExpenses : prevStats.expenses
      )
    : 0;
  const savingsDelta = prevStats ? savingsRateVal - prevSavingsRateVal : 0;

  // Spending breakdown donut data for selected month
  const spendingBreakdown = useMemo(() => {
    const monthExpenses = transactions.filter(
      (t) => getMonthKey(t.date) === selectedMonth && t.type === 'Expense'
    );
    const total = monthExpenses.reduce((s, t) => s + t.amount, 0);
    const items = EXPENSE_CATEGORIES.map((cat) => {
      const value = monthExpenses
        .filter((t) => t.category === cat)
        .reduce((s, t) => s + t.amount, 0);
      const meta = getCategoryMeta(cat);
      return {
        key: cat,
        name: meta.label,
        value: Math.round(value * 100) / 100,
        color: meta.color,
        percentLabel: total > 0 ? Math.round((value / total) * 100) : 0,
      };
    }).filter((item) => item.value > 0);
    return { total: Math.round(total * 100) / 100, items };
  }, [transactions, selectedMonth]);

  // Recent transactions filtered
  const recentTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions
      .filter((t) => getMonthKey(t.date) === selectedMonth)
      .filter((t) => selectedCategory === 'All' || t.category === selectedCategory)
      .filter((t) => quickTypeFilter === 'All' || t.type === quickTypeFilter)
      .filter(
        (t) =>
          !q ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [transactions, selectedMonth, selectedCategory, quickTypeFilter, searchQuery]);

  const kpiCards = [
    {
      label: 'Total Balance',
      value: formatCurrency(balanceVal, preferences.currency),
      delta: `${balanceDelta >= 0 ? '+' : ''}${balanceDelta.toFixed(1)}%`,
      isGood: balanceDelta >= 0,
      sparkData: monthlySeries.map((m) => m.balance),
      sparkColor: '#2F6FED',
    },
    {
      label: 'Monthly Income',
      value: formatCurrency(incomeVal, preferences.currency),
      delta: `${incomeDelta >= 0 ? '+' : ''}${incomeDelta.toFixed(1)}%`,
      isGood: incomeDelta >= 0,
      sparkData: monthlySeries.map((m) =>
        selectedCategory === 'All' ? m.fullIncome : m.income
      ),
      sparkColor: '#16A34A',
    },
    {
      label: 'Monthly Expenses',
      value: formatCurrency(expenseVal, preferences.currency),
      delta: `${expenseDelta >= 0 ? '+' : ''}${expenseDelta.toFixed(1)}%`,
      // Lower expenses is favorable
      isGood: expenseDelta <= 0,
      sparkData: monthlySeries.map((m) =>
        selectedCategory === 'All' ? m.fullExpenses : m.expenses
      ),
      sparkColor: '#F2668B',
    },
    {
      label: 'Savings Rate',
      value: `${savingsRateVal.toFixed(1)}%`,
      delta: `${savingsDelta >= 0 ? '+' : ''}${savingsDelta.toFixed(1)}%`,
      isGood: savingsDelta >= 0,
      sparkData: monthlySeries.map((m) => m.savingsRate),
      sparkColor: '#16A34A',
    },
  ];

  const isDark = preferences.darkMode;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your personal finances"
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
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              icon={ListFilter}
              buttonClassName="h-[38px]"
            />
            <button
              type="button"
              onClick={openAddTransactionModal}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#2F6FED] px-4 text-[13px] font-medium text-white shadow-sm shadow-blue-500/20 transition-colors hover:bg-[#245BD1] cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              Add Transaction
            </button>
          </>
        }
      />

      {/* Row 1: KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="ff-card p-5 transition-shadow hover:shadow-md">
            <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
              {card.label}
            </p>
            <p className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
              {card.value}
            </p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums ${
                    card.isGood
                      ? 'bg-[#E3F9EC] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-[#FEE7E7] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-300'
                  }`}
                >
                  {card.delta}
                </span>
                <span className="truncate text-[12px] text-[#64748B] dark:text-slate-400">
                  vs last month
                </span>
              </div>
              <Sparkline data={card.sparkData} color={card.sparkColor} />
            </div>
          </div>
        ))}
      </section>

      {/* Row 2: Charts */}
      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Income vs Expenses Grouped Bar Chart */}
        <div className="ff-card min-w-0 p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
                Income vs. Expenses
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
                Monthly comparison (Jul - Dec 2026)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12.5px] font-medium text-[#475569] dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2F6FED]" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F2668B]" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-[268px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySeries}
                margin={{ top: 6, right: 6, left: -8, bottom: 0 }}
                barGap={6}
                barCategoryGap="24%"
              >
                <CartesianGrid
                  vertical={false}
                  stroke={isDark ? '#1F2937' : '#EEF2F7'}
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="month"
                  axisLine={{ stroke: isDark ? '#334155' : '#CBD5E1' }}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  tickFormatter={(v) => formatCurrencyCompactAxis(v, preferences.currency)}
                  domain={[0, (dataMax) => Math.max(8000, Math.ceil(dataMax / 2000) * 2000)]}
                  tickCount={5}
                />
                <Tooltip
                  content={<BarTooltip currency={preferences.currency} />}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(241,245,249,0.7)' }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#2F6FED"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#F2668B"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Breakdown Donut Chart */}
        <div className="ff-card min-w-0 p-5 sm:p-6">
          <div className="mb-3">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Spending Breakdown
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              By category in {formatMonthShort(selectedMonth)} 2026
            </p>
          </div>

          {spendingBreakdown.items.length === 0 ? (
            <div className="flex h-[268px] items-center justify-center text-[13.5px] text-[#64748B] dark:text-slate-400">
              No expenses recorded for this month.
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 sm:min-h-[268px] sm:flex-row sm:items-center sm:justify-between sm:gap-5">
              <div className="relative h-[188px] w-[188px] shrink-0 2xl:h-[212px] 2xl:w-[212px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingBreakdown.items}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="56%"
                      outerRadius="92%"
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={1.2}
                      stroke={isDark ? '#111827' : '#FFFFFF'}
                      strokeWidth={2}
                      labelLine={false}
                      label={renderDonutLabel}
                    >
                      {spendingBreakdown.items.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltip currency={preferences.currency} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                  <span className="text-[15px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white 2xl:text-[17px]">
                    {formatCurrency(spendingBreakdown.total, preferences.currency)}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#64748B] dark:text-slate-400">
                    Total Spent
                  </span>
                </div>
              </div>

              <div className="w-full min-w-0 flex-1 space-y-3.5">
                {spendingBreakdown.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex min-w-0 items-center justify-between gap-2 text-[12.5px] 2xl:text-[13px]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium text-[#334155] dark:text-slate-200">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                      <span className="font-semibold text-[#0F172A] dark:text-white">
                        {formatCurrency(item.value, preferences.currency)}
                      </span>
                      <span className="w-8 text-right text-[12px] text-[#64748B] dark:text-slate-400">
                        {item.percentLabel}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Row 3: Recent Transactions Table */}
      <section className="ff-card mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#F1F5F9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
            Recent Transactions
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-[220px] sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-[36px] w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2F6FED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
              />
            </div>

            <div ref={filterBtnRef} className="relative">
              <button
                type="button"
                onClick={() => setFilterMenuOpen((o) => !o)}
                className={`flex h-[36px] w-[36px] items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
                  quickTypeFilter !== 'All'
                    ? 'border-[#2F6FED] bg-[#EEF4FF] text-[#2F6FED] dark:bg-blue-500/15 dark:text-blue-400'
                    : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
                aria-label="Filter transactions by type"
              >
                <Filter className="h-4 w-4" />
              </button>
              {filterMenuOpen && (
                <div className="absolute right-0 z-30 mt-1.5 w-36 rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-lg ff-scale-in dark:border-slate-700 dark:bg-slate-800">
                  {['All', 'Expense', 'Income'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setQuickTypeFilter(type);
                        setFilterMenuOpen(false);
                      }}
                      className={`flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[13px] cursor-pointer ${
                        quickTypeFilter === type
                          ? 'bg-[#EEF4FF] font-medium text-[#2F6FED] dark:bg-blue-500/15 dark:text-blue-400'
                          : 'text-[#334155] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/60'
                      }`}
                    >
                      {type === 'All' ? 'All Types' : type}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/transactions"
              className="px-1 text-[13px] font-medium text-[#2F6FED] transition-colors hover:text-[#245BD1] hover:underline"
            >
              View All
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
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
              {recentTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400"
                  >
                    No transactions match your filters.
                  </td>
                </tr>
              ) : (
                recentTransactions.map((tx) => {
                  const isExpense = tx.type === 'Expense';
                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                    >
                      <td className="ff-table-cell whitespace-nowrap pl-6 pr-4 text-[#475569] tabular-nums dark:text-slate-300">
                        {formatDisplayDate(tx.date, preferences.dateFormat)}
                      </td>
                      <td className="ff-table-cell px-4 font-medium text-[#0F172A] dark:text-slate-100">
                        {tx.description}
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
