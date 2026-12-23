import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TransactionModal from './TransactionModal';
import BudgetModal from './BudgetModal';
import Toast from './Toast';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="min-h-screen lg:pl-[232px]">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
          <Outlet context={{ openSidebar: () => setSidebarOpen(true) }} />
        </div>
      </main>

      <TransactionModal />
      <BudgetModal />
      <Toast />
    </div>
  );
}
