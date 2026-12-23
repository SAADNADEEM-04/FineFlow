import defaultAvatar from '../assets/avatar.svg';

export const AVAILABLE_MONTHS = [
  '2026-12',
  '2026-11',
  '2026-10',
  '2026-09',
  '2026-08',
  '2026-07',
];

export const DEFAULT_MONTH = '2026-12';

// Helper to round to cents cleanly
const r2 = (n) => Math.round(n * 100) / 100;

// 20 total transactions distributed across Jul - Dec 2026:
//   Dec: 6 | Nov: 3 | Oct: 3 | Sep: 3 | Aug: 3 | Jul: 2 -> 20 total (2 pages at 10 per page)
//
// December 2026 totals:
//   Income = $6,240.00 (+8.1% vs Nov)
//   Expenses = $3,180.50 (-2.4% vs Nov), Savings Rate = 49.0%
//   Rent = $1,208.59 (38%) | Food = $572.49 (18%) | Entertainment = $572.49 (18%)
//   Utilities = $445.27 (14%) | Transport = $381.66 (12%)
const SEEDED_TRANSACTIONS = [
  // December 2026 (6)
  { id: 'tx-1201', date: '2026-12-18', description: 'Whole Foods Market & Dining', category: 'Food', type: 'Expense', amount: 572.49, paymentMethod: 'Credit Card (Visa)', status: 'Completed', notes: 'December groceries and dining' },
  { id: 'tx-1202', date: '2026-12-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 6240.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'December payroll & year-end bonus' },
  { id: 'tx-1203', date: '2026-12-15', description: 'Metropolitan Apartments', category: 'Rent', type: 'Expense', amount: 1208.59, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'December rent & renter insurance' },
  { id: 'tx-1204', date: '2026-12-14', description: 'City Power, Gas & Fiber', category: 'Utilities', type: 'Expense', amount: 445.27, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'Electric, heating, mobile & fiber broadband' },
  { id: 'tx-1205', date: '2026-12-12', description: 'Spotify & Winter Fest Tickets', category: 'Entertainment', type: 'Expense', amount: 572.49, paymentMethod: 'Credit Card (Visa)', status: 'Completed', notes: 'Subscriptions, concert & cinema' },
  { id: 'tx-1206', date: '2026-12-10', description: 'Uber, Shell Fuel & Metro Pass', category: 'Transport', type: 'Expense', amount: 381.66, paymentMethod: 'Debit Card', status: 'Completed', notes: 'Rideshare, fuel, auto coverage & transit pass' },

  // November 2026 (3) -> Income $5,772.43 | Expenses $3,258.70
  { id: 'tx-1101', date: '2026-11-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 5772.43, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'November payroll & freelance milestone' },
  { id: 'tx-1102', date: '2026-11-14', description: 'City Power, Fiber & Annual Utilities', category: 'Utilities', type: 'Expense', amount: 2196.7, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'Monthly utilities and annual home service renewal' },
  { id: 'tx-1103', date: '2026-11-06', description: 'Winter Concert & Holiday Shows', category: 'Entertainment', type: 'Expense', amount: 1062.0, paymentMethod: 'Credit Card (Visa)', status: 'Completed', notes: 'Event tickets & streaming subscriptions' },

  // October 2026 (3) -> Income $5,680.00 | Expenses $3,060.00
  { id: 'tx-1001', date: '2026-10-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 5680.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'October payroll & consulting invoice' },
  { id: 'tx-1002', date: '2026-10-12', description: 'Fall Events & Entertainment', category: 'Entertainment', type: 'Expense', amount: 1762.32, paymentMethod: 'Credit Card (Visa)', status: 'Completed', notes: 'Live shows, gaming & cinema outings' },
  { id: 'tx-1003', date: '2026-10-05', description: "Trader Joe's & Dining Out", category: 'Food', type: 'Expense', amount: 1297.68, paymentMethod: 'Debit Card', status: 'Completed', notes: 'October groceries and restaurants' },

  // September 2026 (3) -> Income $6,120.00 | Expenses $3,180.00
  { id: 'tx-0901', date: '2026-09-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 6120.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'September payroll & design contract' },
  { id: 'tx-0902', date: '2026-09-15', description: 'Metropolitan Apartments', category: 'Rent', type: 'Expense', amount: 1653.35, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'September rent & HOA maintenance fee' },
  { id: 'tx-0903', date: '2026-09-08', description: 'Whole Foods & Fall Dining', category: 'Food', type: 'Expense', amount: 1526.65, paymentMethod: 'Credit Card (Visa)', status: 'Completed', notes: 'Groceries, cafes & team dinners' },

  // August 2026 (3) -> Income $5,720.00 | Expenses $3,210.00
  { id: 'tx-0801', date: '2026-08-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 5720.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'August payroll & freelance invoice' },
  { id: 'tx-0802', date: '2026-08-15', description: 'Metropolitan Apartments', category: 'Rent', type: 'Expense', amount: 1327.12, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'August apartment rent & protection plan' },
  { id: 'tx-0803', date: '2026-08-06', description: 'Geico Auto Insurance & Transit', category: 'Transport', type: 'Expense', amount: 1882.88, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'Semi-annual auto policy, fuel & metro pass' },

  // July 2026 (2) -> Income $5,240.00 | Expenses $2,982.00
  { id: 'tx-0701', date: '2026-07-17', description: 'Acme Corp - Monthly Salary', category: 'Income', type: 'Income', amount: 5240.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'July payroll & cashback credit' },
  { id: 'tx-0702', date: '2026-07-15', description: 'Metropolitan Apartments - Lease Renewal', category: 'Rent', type: 'Expense', amount: 2982.0, paymentMethod: 'Bank Transfer', status: 'Completed', notes: 'July rent & annual lease renewal deposit' },
];

export const INITIAL_TRANSACTIONS = [...SEEDED_TRANSACTIONS].sort((a, b) => {
  if (b.date !== a.date) return b.date.localeCompare(a.date);
  return a.id.localeCompare(b.id);
});

// Net cashflow across initial 20 transactions (Jul - Dec 2026):
// Income:  6240 + 5772.43 + 5680 + 6120 + 5720 + 5240 = 34,772.43
// Expense: 3180.50 + 3258.70 + 3060 + 3180 + 3210 + 2982 = 18,871.20
// Net:     15,901.23
// Set opening balance offset so Total Balance displays exactly $14,850.20 on initial seed.
export const INITIAL_BALANCE_TARGET = 14850.2;

const initialNet = INITIAL_TRANSACTIONS.reduce(
  (sum, t) => (t.type === 'Income' ? sum + t.amount : sum - t.amount),
  0
);
export const OPENING_BALANCE_OFFSET = r2(INITIAL_BALANCE_TARGET - initialNet);

export const INITIAL_BUDGETS = [
  { id: 'bdg-rent', category: 'Rent', name: 'Rent & Housing', limit: 1500 },
  { id: 'bdg-food', category: 'Food', name: 'Food & Dining', limit: 600 },
  { id: 'bdg-ent', category: 'Entertainment', name: 'Entertainment & Leisure', limit: 450 },
  { id: 'bdg-util', category: 'Utilities', name: 'Utilities & Bills', limit: 500 },
  { id: 'bdg-trans', category: 'Transport', name: 'Transport & Commute', limit: 500 },
  { id: 'bdg-shop', category: 'Shopping', name: 'Shopping & Retail', limit: 450 },
];

export const INITIAL_PROFILE = {
  fullName: 'Alex Morgan',
  email: 'alex@fineflow.io',
  phone: '+1 (555) 019-2834',
  occupation: 'Product Designer',
  avatar: defaultAvatar,
};

export const INITIAL_PREFERENCES = {
  currency: 'USD',
  dateFormat: 'MMM DD, YYYY',
  darkMode: false,
  compactView: false,
};

export const INITIAL_NOTIFICATIONS = {
  budgetAlerts: true,
  monthlySummary: true,
  transactionAlerts: true,
  emailNotifications: false,
};

export const INITIAL_SESSIONS = [
  {
    id: 'sess-1',
    device: 'Chrome on macOS',
    location: 'San Francisco, CA',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'sess-2',
    device: 'FineFlow iOS App',
    location: 'San Francisco, CA',
    lastActive: '2 hours ago',
    current: false,
  },
];
