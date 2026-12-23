import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  INITIAL_BUDGETS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREFERENCES,
  INITIAL_PROFILE,
  INITIAL_SESSIONS,
  INITIAL_TRANSACTIONS,
  DEFAULT_MONTH,
} from '../data/seedData';
import { getMonthKey } from '../utils/format';

const STORAGE_KEY = 'fineflow_state_v3';

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const FineFlowContext = createContext(null);

export function FineFlowProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [transactions, setTransactions] = useState(
    () => persisted?.transactions ?? INITIAL_TRANSACTIONS
  );
  const [budgets, setBudgets] = useState(
    () => persisted?.budgets ?? INITIAL_BUDGETS
  );
  const [profile, setProfile] = useState(
    () => persisted?.profile ?? INITIAL_PROFILE
  );
  const [preferences, setPreferences] = useState(
    () => persisted?.preferences ?? INITIAL_PREFERENCES
  );
  const [notifications, setNotifications] = useState(
    () => persisted?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    () => persisted?.twoFactorEnabled ?? true
  );
  const [sessions, setSessions] = useState(
    () => persisted?.sessions ?? INITIAL_SESSIONS
  );
  const [alertsRead, setAlertsRead] = useState(false);

  // Modal states
  const [transactionModal, setTransactionModal] = useState({
    isOpen: false,
    mode: 'add',
    transaction: null,
  });
  const [budgetModal, setBudgetModal] = useState({
    isOpen: false,
    mode: 'add',
    budget: null,
  });

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, variant = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          transactions,
          budgets,
          profile,
          preferences,
          notifications,
          twoFactorEnabled,
          sessions,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions, budgets, profile, preferences, notifications, twoFactorEnabled, sessions]);

  // Sync dark mode and compact view classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (preferences.compactView) {
      root.classList.add('compact-mode');
    } else {
      root.classList.remove('compact-mode');
    }
  }, [preferences.darkMode, preferences.compactView]);

  // Transaction CRUD
  const addTransaction = useCallback(
    (payload) => {
      const newTx = {
        id: `tx-${Date.now()}`,
        ...payload,
        amount: Math.round(Number(payload.amount) * 100) / 100,
      };
      setTransactions((prev) =>
        [newTx, ...prev].sort((a, b) => {
          if (b.date !== a.date) return b.date.localeCompare(a.date);
          return b.id.localeCompare(a.id);
        })
      );
      showToast('Transaction added successfully');
      return newTx;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id, payload) => {
      setTransactions((prev) =>
        prev
          .map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...payload,
                  amount: Math.round(Number(payload.amount) * 100) / 100,
                }
              : t
          )
          .sort((a, b) => {
            if (b.date !== a.date) return b.date.localeCompare(a.date);
            return b.id.localeCompare(a.id);
          })
      );
      showToast('Transaction updated');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast('Transaction deleted', 'info');
    },
    [showToast]
  );

  // Budget CRUD
  const addBudget = useCallback(
    (payload) => {
      const existing = budgets.find((b) => b.category === payload.category);
      if (existing) {
        setBudgets((prev) =>
          prev.map((b) =>
            b.id === existing.id
              ? { ...b, name: payload.name, limit: Number(payload.limit) }
              : b
          )
        );
        showToast(`${payload.name} budget updated`);
        return;
      }
      const newBudget = {
        id: `bdg-${Date.now()}`,
        ...payload,
        limit: Number(payload.limit),
      };
      setBudgets((prev) => [...prev, newBudget]);
      showToast('Budget created successfully');
    },
    [budgets, showToast]
  );

  const updateBudget = useCallback(
    (id, payload) => {
      setBudgets((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, ...payload, limit: Number(payload.limit) } : b
        )
      );
      showToast('Budget updated');
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    (id) => {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      showToast('Budget deleted', 'info');
    },
    [showToast]
  );

  // Dynamic notification alerts computed from December spending vs budgets & large tx
  const alertItems = useMemo(() => {
    const items = [];
    const currentTx = transactions.filter((t) => getMonthKey(t.date) === DEFAULT_MONTH);
    if (notifications.budgetAlerts) {
      budgets.forEach((b) => {
        const spent = currentTx
          .filter((t) => t.type === 'Expense' && t.category === b.category)
          .reduce((s, t) => s + t.amount, 0);
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        if (pct > 100) {
          items.push({
            id: `alert-over-${b.id}`,
            title: `${b.name} is over budget`,
            subtitle: `Used ${pct}% of your monthly limit`,
            tone: 'danger',
          });
        } else if (pct > 85) {
          items.push({
            id: `alert-near-${b.id}`,
            title: `${b.name} nearing limit`,
            subtitle: `Used ${pct}% of your monthly limit`,
            tone: 'warning',
          });
        }
      });
    }
    if (notifications.transactionAlerts) {
      const largeTx = currentTx.find((t) => t.type === 'Expense' && t.amount >= 500);
      if (largeTx) {
        items.push({
          id: `alert-tx-${largeTx.id}`,
          title: `Large expense recorded`,
          subtitle: `${largeTx.description} on ${largeTx.date}`,
          tone: 'info',
        });
      }
    }
    return items;
  }, [transactions, budgets, notifications.budgetAlerts, notifications.transactionAlerts]);

  const openAddTransactionModal = useCallback(() => {
    setTransactionModal({ isOpen: true, mode: 'add', transaction: null });
  }, []);

  const openEditTransactionModal = useCallback((transaction) => {
    setTransactionModal({ isOpen: true, mode: 'edit', transaction });
  }, []);

  const closeTransactionModal = useCallback(() => {
    setTransactionModal({ isOpen: false, mode: 'add', transaction: null });
  }, []);

  const openAddBudgetModal = useCallback(() => {
    setBudgetModal({ isOpen: true, mode: 'add', budget: null });
  }, []);

  const openEditBudgetModal = useCallback((budget) => {
    setBudgetModal({ isOpen: true, mode: 'edit', budget });
  }, []);

  const closeBudgetModal = useCallback(() => {
    setBudgetModal({ isOpen: false, mode: 'add', budget: null });
  }, []);

  const updateProfile = useCallback(
    (next) => {
      setProfile((prev) => ({ ...prev, ...next }));
      showToast('Profile information saved');
    },
    [showToast]
  );

  const updatePreferences = useCallback((partial) => {
    setPreferences((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateNotifications = useCallback((partial) => {
    setNotifications((prev) => ({ ...prev, ...partial }));
  }, []);

  const revokeOtherSessions = useCallback(() => {
    setSessions((prev) => prev.filter((s) => s.current));
    showToast('Signed out of other sessions');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setProfile(INITIAL_PROFILE);
    setPreferences(INITIAL_PREFERENCES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setTwoFactorEnabled(true);
    setSessions(INITIAL_SESSIONS);
    setAlertsRead(false);
    showToast('Demo data restored');
  }, [showToast]);

  const value = {
    transactions,
    budgets,
    profile,
    preferences,
    notifications,
    twoFactorEnabled,
    setTwoFactorEnabled,
    sessions,
    alertItems,
    alertsRead,
    setAlertsRead,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addBudget,
    updateBudget,
    deleteBudget,
    updateProfile,
    updatePreferences,
    updateNotifications,
    revokeOtherSessions,
    resetDemoData,
    transactionModal,
    openAddTransactionModal,
    openEditTransactionModal,
    closeTransactionModal,
    budgetModal,
    openAddBudgetModal,
    openEditBudgetModal,
    closeBudgetModal,
    toast,
    setToast,
    showToast,
  };

  return <FineFlowContext.Provider value={value}>{children}</FineFlowContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFineFlow() {
  const ctx = useContext(FineFlowContext);
  if (!ctx) throw new Error('useFineFlow must be used within FineFlowProvider');
  return ctx;
}
