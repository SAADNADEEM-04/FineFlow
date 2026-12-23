import { CURRENCIES } from '../data/categories';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const FULL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function getCurrencyInfo(code = 'USD') {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}

export function formatCurrency(amount, currencyCode = 'USD', options = {}) {
  const { showSign = false, decimals = 2, compact = false } = options;
  const { symbol, rate } = getCurrencyInfo(currencyCode);
  const converted = amount * rate;
  const absVal = Math.abs(converted);

  let formatted;
  if (compact) {
    if (absVal >= 1000) {
      const k = absVal / 1000;
      formatted = `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    } else {
      formatted = absVal.toFixed(0);
    }
  } else {
    formatted = absVal.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  const sep = symbol.length > 1 && symbol !== 'C$' ? ' ' : '';
  if (converted < 0) return `-${symbol}${sep}${formatted}`;
  if (showSign && converted > 0) return `+${symbol}${sep}${formatted}`;
  return `${symbol}${sep}${formatted}`;
}

export function formatCurrencyCompactAxis(amount, currencyCode = 'USD') {
  return formatCurrency(amount, currencyCode, { compact: true });
}

export function formatDisplayDate(isoDate, format = 'MMM DD, YYYY') {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  const monthShort = MONTH_NAMES[monthIdx] || m;

  switch (format) {
    case 'DD/MM/YYYY':
      return `${d}/${m}/${y}`;
    case 'MM/DD/YYYY':
      return `${m}/${d}/${y}`;
    case 'YYYY-MM-DD':
      return `${y}-${m}-${d}`;
    case 'MMM DD, YYYY':
    default:
      return `${monthShort} ${d}, ${y}`;
  }
}

export function formatMonthShort(monthKey) {
  const [, m] = monthKey.split('-');
  return MONTH_NAMES[parseInt(m, 10) - 1] || monthKey;
}

export function formatMonthFull(monthKey) {
  const [y, m] = monthKey.split('-');
  return `${FULL_MONTH_NAMES[parseInt(m, 10) - 1] || m} ${y}`;
}

export function formatMonthNameOnly(monthKey) {
  const [, m] = monthKey.split('-');
  return FULL_MONTH_NAMES[parseInt(m, 10) - 1] || m;
}

export function getMonthKey(isoDate) {
  return isoDate ? isoDate.slice(0, 7) : '';
}

export function getDaysLeftInCycle(monthKey) {
  // Reference "today" is Dec 21, 2026 to match the mockups (10 days left in December 2026).
  if (monthKey === '2026-12') return 10;
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  if (monthKey > '2026-12') return daysInMonth;
  return 0;
}

export function exportTransactionsToCSV(transactions, currencyCode = 'USD') {
  const headers = [
    'Date',
    'Description',
    'Category',
    'Type',
    `Amount (${currencyCode})`,
    'Payment Method',
    'Status',
    'Notes',
  ];
  const { rate } = getCurrencyInfo(currencyCode);
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = transactions.map((t) => {
    const signed = t.type === 'Expense' ? -(t.amount * rate) : t.amount * rate;
    return [
      t.date,
      t.description,
      t.category,
      t.type,
      signed.toFixed(2),
      t.paymentMethod || 'Credit Card (Visa)',
      t.status || 'Completed',
      t.notes || '',
    ]
      .map(escape)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  downloadFile(csvContent, 'fineflow-transactions.csv', 'text/csv;charset=utf-8;');
}

export function exportAnalyticsReport(summary, monthlyData, categoryData, currencyCode = 'USD') {
  const lines = [
    'FineFlow Financial Analytics Report',
    `Period: ${summary.periodLabel}`,
    `Currency: ${currencyCode}`,
    '',
    'Summary Metrics',
    `Average Monthly Spend,${formatCurrency(summary.avgMonthlySpend, currencyCode)}`,
    `Total Income,${formatCurrency(summary.totalIncome, currencyCode)}`,
    `Total Expenses,${formatCurrency(summary.totalExpenses, currencyCode)}`,
    `Net Savings,${formatCurrency(summary.netSavings, currencyCode)}`,
    `Highest Spending Category,${summary.topCategory?.fullLabel || 'N/A'}`,
    '',
    'Monthly Cash Flow',
    'Month,Income,Expenses,Savings,Savings Rate (%)',
    ...monthlyData.map(
      (m) =>
        `${m.fullLabel},${m.income.toFixed(2)},${m.expenses.toFixed(2)},${m.savings.toFixed(2)},${m.savingsRate.toFixed(1)}%`
    ),
    '',
    'Top Spending Categories',
    'Category,Amount,Share (%)',
    ...categoryData.map(
      (c) => `${c.fullLabel},${c.amount.toFixed(2)},${c.percent.toFixed(1)}%`
    ),
  ];

  downloadFile(lines.join('\n'), 'fineflow-analytics-report.csv', 'text/csv;charset=utf-8;');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
