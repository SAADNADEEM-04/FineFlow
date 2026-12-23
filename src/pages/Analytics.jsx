import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Calendar, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import CustomSelect from '../components/CustomSelect';
import Sparkline from '../components/Sparkline';
import CategoryIcon from '../components/CategoryIcon';
import { useFineFlow } from '../context/FineFlowContext';
import { AVAILABLE_MONTHS } from '../data/seedData';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../data/categories';
import {
  exportAnalyticsReport,
  formatCurrency,
  formatCurrencyCompactAxis,
  formatMonthFull,
  formatMonthShort,
  getMonthKey,
} from '../utils/format';

function CashFlowTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="min-w-[190px] rounded-xl border border-[#E8ECF2] bg-white px-4 py-3 text-[12.5px] shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-2 font-semibold text-[#0F172A] dark:text-white">{row.fullLabel}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#2F6FED]">Income:</span>
          <span className="font-semibold tabular-nums text-[#2F6FED]">
            {formatCurrency(row.income, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#F2668B]">Expenses:</span>
          <span className="font-semibold tabular-nums text-[#F2668B]">
            {formatCurrency(row.expenses, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[#F1F5F9] pt-1 dark:border-slate-700">
          <span className="text-[#16A34A]">Savings:</span>
          <span className="font-semibold tabular-nums text-[#16A34A]">
            {formatCurrency(row.savings, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

function SavingsTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#E8ECF2] bg-white px-3 py-2 text-[12.5px] shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-800">
      <p className="font-semibold text-[#0F172A] dark:text-white">{row.fullLabel}</p>
      <p className="mt-0.5 tabular-nums text-[#2F6FED] font-medium">
        Savings Rate: {row.savingsRate.toFixed(1)}%
      </p>
    </div>
  );
}

export default function Analytics() {
  const { openSidebar } = useOutletContext();
  const { transactions, preferences, showToast } = useFineFlow();
  const [range, setRange] = useState('6');

  const rangeOptions = [
    { value: '6', label: 'Last 6 Months' },
    { value: '3', label: 'Last 3 Months' },
    { value: '1', label: 'This Month' },
  ];

  const monthsCount = parseInt(range, 10);
  const selectedMonths = useMemo(
    () => AVAILABLE_MONTHS.slice(0, monthsCount).reverse(),
    [monthsCount]
  );

  const monthlyData = useMemo(() => {
    return selectedMonths.map((mk) => {
      const monthTx = transactions.filter((t) => getMonthKey(t.date) === mk);
      const income = monthTx
        .filter((t) => t.type === 'Income')
        .reduce((s, t) => s + t.amount, 0);
      const expenses = monthTx
        .filter((t) => t.type === 'Expense')
        .reduce((s, t) => s + t.amount, 0);
      const savings = income - expenses;
      const savingsRate = income > 0 ? (savings / income) * 100 : 0;
      return {
        monthKey: mk,
        month: formatMonthShort(mk),
        fullLabel: formatMonthFull(mk),
        income: Math.round(income * 100) / 100,
        expenses: Math.round(expenses * 100) / 100,
        savings: Math.round(savings * 100) / 100,
        savingsRate: Math.round(savingsRate * 10) / 10,
      };
    });
  }, [transactions, selectedMonths]);

  const categoryData = useMemo(() => {
    const monthSet = new Set(selectedMonths);
    const expenses = transactions.filter(
      (t) => t.type === 'Expense' && monthSet.has(getMonthKey(t.date))
    );
    const total = expenses.reduce((s, t) => s + t.amount, 0);
    return EXPENSE_CATEGORIES.map((cat) => {
      const amount = expenses
        .filter((t) => t.category === cat)
        .reduce((s, t) => s + t.amount, 0);
      const meta = getCategoryMeta(cat);
      return {
        key: cat,
        fullLabel: meta.analyticsLabel,
        amount: Math.round(amount * 100) / 100,
        monthlyAvg: Math.round((amount / Math.max(selectedMonths.length, 1)) * 100) / 100,
        percent: total > 0 ? (amount / total) * 100 : 0,
        color: meta.color,
      };
    })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, selectedMonths]);

  const totalIncome = monthlyData.reduce((s, m) => s + m.income, 0);
  const totalExpenses = monthlyData.reduce((s, m) => s + m.expenses, 0);
  const netSavings = totalIncome - totalExpenses;
  const avgMonthlySpend = totalExpenses / Math.max(monthlyData.length, 1);
  const topCategory = categoryData[0] || null;

  // Compute comparison delta vs earlier half/previous period
  const prevSpendRef = monthlyData.length > 1 ? monthlyData[0].expenses : totalExpenses;
  const currSpendRef = monthlyData[monthlyData.length - 1]?.expenses || 0;
  const spendDelta = prevSpendRef > 0 ? ((currSpendRef - prevSpendRef) / prevSpendRef) * 100 : 0;

  const prevSavingsRef = monthlyData.length > 1 ? monthlyData[0].savings : netSavings;
  const currSavingsRef = monthlyData[monthlyData.length - 1]?.savings || 0;
  const savingsDelta =
    prevSavingsRef > 0 ? ((currSavingsRef - prevSavingsRef) / prevSavingsRef) * 100 : 0;

  const periodLabel =
    selectedMonths.length === 1
      ? formatMonthFull(selectedMonths[0])
      : `${formatMonthShort(selectedMonths[0])} - ${formatMonthShort(
          selectedMonths[selectedMonths.length - 1]
        )} 2026`;

  const distributionSubtitle =
    selectedMonths.length === 1
      ? `Distribution in ${formatMonthFull(selectedMonths[0])}`
      : `Distribution across the last ${selectedMonths.length} months`;

  const maxCategoryPct = categoryData[0]?.percent || 1;
  const isDark = preferences.darkMode;

  const handleExportReport = () => {
    exportAnalyticsReport(
      { periodLabel, avgMonthlySpend, totalIncome, totalExpenses, netSavings, topCategory },
      monthlyData,
      categoryData,
      preferences.currency
    );
    showToast('Analytics report exported');
  };

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Deep dive into your spending trends and savings"
        onMenuClick={openSidebar}
        actions={
          <>
            <CustomSelect
              value={range}
              onChange={setRange}
              options={rangeOptions}
              icon={Calendar}
              buttonClassName="h-[38px]"
            />
            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#475569] dark:text-slate-300" />
              Export Report
            </button>
          </>
        }
      />

      {/* Row 1: 3 KPI Cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Average Monthly Spend */}
        <div className="ff-card p-5 transition-shadow hover:shadow-md">
          <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
            Average Monthly Spend
          </p>
          <p className="mt-2 text-[26px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
            {formatCurrency(avgMonthlySpend, preferences.currency)}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums ${
                  spendDelta <= 0
                    ? 'bg-[#E3F9EC] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-[#FEE7E7] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {spendDelta >= 0 ? '+' : ''}
                {spendDelta.toFixed(1)}%
              </span>
              <span className="text-[12px] text-[#64748B] dark:text-slate-400">
                vs start of period
              </span>
            </div>
            <Sparkline data={monthlyData.map((m) => m.expenses)} color="#2F6FED" />
          </div>
        </div>

        {/* Highest Spending Category */}
        <div className="ff-card p-5 transition-shadow hover:shadow-md">
          <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
            Highest Spending Category
          </p>
          {topCategory ? (
            <>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CategoryIcon
                    category={topCategory.key}
                    className="h-5 w-5 shrink-0 text-[#475569] dark:text-slate-300"
                  />
                  <span className="truncate text-[19px] font-bold tracking-[-0.015em] text-[#0F172A] dark:text-white">
                    {topCategory.fullLabel}
                  </span>
                </div>
                <span className="text-[18px] font-bold tabular-nums text-[#0F172A] dark:text-white">
                  {formatCurrency(topCategory.monthlyAvg, preferences.currency)}
                  <span className="text-[13px] font-normal text-[#64748B] dark:text-slate-400">
                    {' '}/ mo
                  </span>
                </span>
              </div>
              <p className="mt-4 text-[12.5px] text-[#64748B] dark:text-slate-400">
                {topCategory.percent.toFixed(1)}% of total expenses
              </p>
            </>
          ) : (
            <p className="mt-3 text-[14px] text-[#64748B]">No expense data available</p>
          )}
        </div>

        {/* Net Savings */}
        <div className="ff-card p-5 transition-shadow hover:shadow-md">
          <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
            Net Savings
          </p>
          <p className="mt-2 text-[26px] font-bold tracking-[-0.02em] tabular-nums text-[#0F172A] dark:text-white">
            {formatCurrency(netSavings, preferences.currency)}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums ${
                  savingsDelta >= 0
                    ? 'bg-[#E3F9EC] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-[#FEE7E7] text-[#DC2626] dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {savingsDelta >= 0 ? '+' : ''}
                {savingsDelta.toFixed(1)}%
              </span>
              <span className="text-[12px] text-[#64748B] dark:text-slate-400">
                vs start of period
              </span>
            </div>
            <Sparkline data={monthlyData.map((m) => m.savings)} color="#16A34A" />
          </div>
        </div>
      </section>

      {/* Row 2: Monthly Cash Flow Trend Area Chart */}
      <section className="ff-card mt-5 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Monthly Cash Flow Trend
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              Income vs. Expenses ({periodLabel})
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

        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlyData}
              margin={{ top: 10, right: 16, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="incomeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2F6FED" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#2F6FED" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="expenseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F2668B" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#F2668B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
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
              />
              <Tooltip content={<CashFlowTooltip currency={preferences.currency} />} />
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#2F6FED"
                strokeWidth={2.3}
                fillOpacity={1}
                fill="url(#incomeAreaGrad)"
                activeDot={{ r: 5, fill: '#2F6FED', stroke: '#fff', strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#F2668B"
                strokeWidth={2.3}
                fillOpacity={1}
                fill="url(#expenseAreaGrad)"
                activeDot={{ r: 5, fill: '#F2668B', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Row 3: Top Spending Categories & Monthly Savings Rate */}
      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Top Spending Categories */}
        <div className="ff-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Top Spending Categories
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              {distributionSubtitle}
            </p>
          </div>

          <div className="space-y-4">
            {categoryData.map((cat) => {
              const barWidth = Math.max(6, (cat.percent / maxCategoryPct) * 100);
              return (
                <div key={cat.key}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-[13.5px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span style={{ color: cat.color }} className="shrink-0">
                        <CategoryIcon category={cat.key} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="truncate font-medium text-[#1E293B] dark:text-slate-100">
                        {cat.fullLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span className="font-semibold text-[#0F172A] dark:text-white">
                        {formatCurrency(cat.amount, preferences.currency)}
                      </span>
                      <span className="w-11 text-right text-[12.5px] text-[#64748B] dark:text-slate-400">
                        {cat.percent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${barWidth}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Savings Rate */}
        <div className="ff-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Monthly Savings Rate
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              Savings percentage over time ({periodLabel})
            </p>
          </div>

          <div className="h-[268px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 24, right: 8, left: -16, bottom: 0 }}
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
                  tickFormatter={(v) => `${v}%`}
                  domain={[0, 65]}
                  ticks={[0, 20, 40, 60]}
                />
                <Tooltip
                  content={<SavingsTooltip />}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(241,245,249,0.7)' }}
                />
                <Bar dataKey="savingsRate" radius={[6, 6, 0, 0]} maxBarSize={54}>
                  {monthlyData.map((entry, idx) => (
                    <Cell
                      key={entry.monthKey}
                      fill={
                        idx === monthlyData.length - 1
                          ? '#2F6FED'
                          : isDark
                          ? '#3B5B92'
                          : '#BDD4FD'
                      }
                    />
                  ))}
                  <LabelList
                    dataKey="savingsRate"
                    position="top"
                    formatter={(v) => `${Number(v).toFixed(1)}%`}
                    style={{
                      fill: isDark ? '#E2E8F0' : '#0F172A',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
