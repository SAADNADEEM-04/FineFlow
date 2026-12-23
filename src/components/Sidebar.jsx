import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  ArrowLeftRight,
  BarChart3,
  PieChart,
  Settings,
  X,
} from 'lucide-react';
import Logo from './Logo';
import Avatar from './Avatar';
import { useFineFlow } from '../context/FineFlowContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/budgets', label: 'Budgets', icon: PieChart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { profile } = useFineFlow();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-[1px] lg:hidden ff-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[232px] flex-col border-r border-[#E8ECF2] bg-white transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-[#0F172A] lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top brand */}
        <div className="flex h-[76px] items-center justify-between px-5">
          <NavLink to="/" onClick={onClose} className="focus:outline-none">
            <Logo />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="mt-2 flex-1 space-y-1 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[14px] transition-colors ${
                  isActive
                    ? 'bg-[#EEF4FF] font-medium text-[#2F6FED] dark:bg-blue-500/15 dark:text-blue-400'
                    : 'font-normal text-[#475569] hover:bg-[#F6F8FC] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive
                        ? 'text-[#2F6FED] dark:text-blue-400'
                        : 'text-[#64748B] group-hover:text-[#334155] dark:text-slate-400 dark:group-hover:text-slate-200'
                    }`}
                    strokeWidth={1.85}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom user profile card */}
        <div className="border-t border-[#F1F5F9] p-4 dark:border-slate-800">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-[#F6F8FC] dark:hover:bg-slate-800/70"
          >
            <Avatar src={profile.avatar} name={profile.fullName} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#0F172A] dark:text-slate-100">
                {profile.fullName}
              </p>
              <p className="truncate text-[11.5px] text-[#64748B] dark:text-slate-400">
                {profile.email}
              </p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
