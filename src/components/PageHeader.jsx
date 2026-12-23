import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, CheckCheck, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import Avatar from './Avatar';
import { useFineFlow } from '../context/FineFlowContext';

export default function PageHeader({ title, subtitle, actions, onMenuClick }) {
  const { profile, alertItems, alertsRead, setAlertsRead } = useFineFlow();
  const [notifOpen, setNotifOpen] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const unreadCount = alertsRead ? 0 : alertItems.length;

  return (
    <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-[26px] font-bold leading-tight tracking-[-0.025em] text-[#0F172A] dark:text-white sm:text-[28px]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-[13.5px] text-[#64748B] dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {actions}

        {/* Notification bell button */}
        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-[38px] w-[38px] items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-[17px] w-[17px]" strokeWidth={1.85} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-800" />
            )}
          </button>

          {notifOpen && (
            <div className="fixed left-4 right-4 top-20 z-40 rounded-2xl border border-[#E8ECF2] bg-white shadow-xl shadow-slate-900/10 ff-scale-in sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-3 dark:border-slate-700">
                <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white">
                  Notifications
                </span>
                {alertItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAlertsRead(true)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>
              <div className="max-h-72 divide-y divide-[#F1F5F9] overflow-y-auto dark:divide-slate-700/70">
                {alertItems.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[13px] text-[#64748B] dark:text-slate-400">
                    You&apos;re all caught up! No new alerts.
                  </div>
                ) : (
                  alertItems.map((item) => {
                    const ToneIcon =
                      item.tone === 'danger'
                        ? AlertCircle
                        : item.tone === 'warning'
                        ? AlertTriangle
                        : Info;
                    const toneColor =
                      item.tone === 'danger'
                        ? 'text-rose-500 bg-rose-50 dark:bg-rose-500/15'
                        : item.tone === 'warning'
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/15'
                        : 'text-blue-500 bg-blue-50 dark:bg-blue-500/15';
                    return (
                      <div key={item.id} className="flex items-start gap-3 px-4 py-3">
                        <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${toneColor}`}>
                          <ToneIcon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#0F172A] dark:text-slate-100">
                            {item.title}
                          </p>
                          <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="border-t border-[#F1F5F9] px-4 py-2.5 dark:border-slate-700">
                <Link
                  to="/settings"
                  onClick={() => setNotifOpen(false)}
                  className="text-[12px] font-medium text-[#2F6FED] hover:underline"
                >
                  Manage alert preferences
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Avatar link */}
        <Link to="/settings" title={profile.fullName} className="shrink-0">
          <Avatar src={profile.avatar} name={profile.fullName} size="md" />
        </Link>
      </div>
    </header>
  );
}
