import { useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Camera, CheckCircle2, RotateCcw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import CustomSelect from '../components/CustomSelect';
import ConfirmDialog from '../components/ConfirmDialog';
import { useFineFlow } from '../context/FineFlowContext';
import { CURRENCIES, DATE_FORMATS } from '../data/categories';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[#2F6FED]' : 'bg-[#CBD5E1] dark:bg-slate-600'
      }`}
    >
      <span
        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-[21px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const { openSidebar } = useOutletContext();
  const {
    profile,
    updateProfile,
    preferences,
    updatePreferences,
    notifications,
    updateNotifications,
    twoFactorEnabled,
    setTwoFactorEnabled,
    sessions,
    revokeOtherSessions,
    resetDemoData,
    showToast,
  } = useFineFlow();

  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    occupation: profile.occupation,
  });

  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
  });
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const currencyOptions = CURRENCIES.map((c) => ({
    value: c.code,
    label: c.label,
  }));

  const dateFormatOptions = DATE_FORMATS.map((d) => ({
    value: d.value,
    label: d.label,
  }));

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      showToast('Full name and email are required', 'error');
      return;
    }
    updateProfile({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      occupation: form.occupation.trim(),
    });
  };

  const handleCancelProfile = () => {
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      occupation: profile.occupation,
    });
    showToast('Changes discarded', 'info');
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please select an image smaller than 2MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: reader.result });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next) {
      showToast('Enter both current and new password', 'error');
      return;
    }
    if (passwords.next.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    setPasswords({ current: '', next: '' });
    showToast('Password updated successfully');
  };

  const notificationItems = [
    {
      key: 'budgetAlerts',
      title: 'Budget Alerts',
      desc: 'Notify when spending exceeds 80% of budget',
    },
    {
      key: 'monthlySummary',
      title: 'Monthly Summary Reports',
      desc: 'Receive monthly financial digest on the 1st of each month',
    },
    {
      key: 'transactionAlerts',
      title: 'Transaction Alerts',
      desc: 'Alert on individual transactions above $500',
    },
    {
      key: 'emailNotifications',
      title: 'Email Notifications',
      desc: 'Receive periodic account activity summaries via email',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, preferences, and account"
        onMenuClick={openSidebar}
      />

      {/* Profile Information Card */}
      <section className="ff-card p-6">
        <div className="mb-6">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
            Profile Information
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
            Update your personal details and contact information.
          </p>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Avatar block */}
          <div className="flex flex-col items-center lg:w-[220px] lg:shrink-0">
            <div className="relative">
              <Avatar src={profile.avatar} name={profile.fullName} size="lg" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] shadow-sm transition-colors hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                aria-label="Upload new avatar"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-1.5 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              Change Avatar
            </button>
            <button
              type="button"
              onClick={() => updateProfile({ avatar: null })}
              className="mt-2 text-[12.5px] font-medium text-[#64748B] transition-colors hover:text-rose-600 dark:text-slate-400 cursor-pointer"
            >
              Remove
            </button>
          </div>

          {/* Form fields */}
          <form onSubmit={handleSaveProfile} className="flex-1">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-role"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300"
                >
                  Occupation
                </label>
                <input
                  id="profile-role"
                  type="text"
                  value={form.occupation}
                  onChange={(e) => setForm((p) => ({ ...p, occupation: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="submit"
                className="rounded-[10px] bg-[#2F6FED] px-5 py-2 text-[13.5px] font-medium text-white shadow-sm shadow-blue-500/20 transition-colors hover:bg-[#245BD1] cursor-pointer"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={handleCancelProfile}
                className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-[13.5px] font-medium text-[#334155] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Row 2: Preferences & Notifications */}
      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Preferences */}
        <div className="ff-card p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Preferences
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              Customize your app experience and localization.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
                Currency
              </label>
              <CustomSelect
                fullWidth
                value={preferences.currency}
                onChange={(code) => {
                  updatePreferences({ currency: code });
                  showToast(`Currency updated to ${code}`);
                }}
                options={currencyOptions}
                buttonClassName="py-2.5 text-[13.5px]"
              />
              <p className="mt-1.5 text-[12px] text-[#64748B] dark:text-slate-400">
                Primary currency for calculations and dashboard
              </p>
            </div>

            <div className="sm:col-span-5">
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-slate-300">
                Date Format
              </label>
              <CustomSelect
                fullWidth
                value={preferences.dateFormat}
                onChange={(fmt) => {
                  updatePreferences({ dateFormat: fmt });
                  showToast(`Date format set to ${fmt}`);
                }}
                options={dateFormatOptions}
                buttonClassName="py-2.5 text-[13.5px]"
              />
            </div>
          </div>

          <div className="my-5 border-t border-[#F1F5F9] dark:border-slate-800" />

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-medium text-[#0F172A] dark:text-slate-100">
                  Dark Mode
                </p>
                <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                  Enable dark visual interface
                </p>
              </div>
              <ToggleSwitch
                checked={preferences.darkMode}
                label="Toggle Dark Mode"
                onChange={(val) => updatePreferences({ darkMode: val })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-medium text-[#0F172A] dark:text-slate-100">
                  Compact View
                </p>
                <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                  Denser layout for tables and data
                </p>
              </div>
              <ToggleSwitch
                checked={preferences.compactView}
                label="Toggle Compact View"
                onChange={(val) => updatePreferences({ compactView: val })}
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="ff-card p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Notifications
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              Control how and when you receive alerts.
            </p>
          </div>

          <div className="space-y-4.5">
            {notificationItems.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13.5px] font-medium text-[#0F172A] dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
                <ToggleSwitch
                  checked={notifications[item.key]}
                  label={`Toggle ${item.title}`}
                  onChange={(val) => updateNotifications({ [item.key]: val })}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 3: Security & Account */}
      <section className="ff-card mt-5 p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-white">
              Security &amp; Account
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-slate-400">
              Manage your password, authentication, and session settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Change Password */}
          <form onSubmit={handlePasswordSubmit} className="lg:col-span-7">
            <h3 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
              Change Password
            </h3>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="pwd-current"
                  className="mb-1.5 block text-[12.5px] font-medium text-[#334155] dark:text-slate-300"
                >
                  Current Password
                </label>
                <input
                  id="pwd-current"
                  type="password"
                  placeholder="••••••••"
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>

              <div className="flex-1">
                <label
                  htmlFor="pwd-new"
                  className="mb-1.5 block text-[12.5px] font-medium text-[#334155] dark:text-slate-300"
                >
                  New Password
                </label>
                <input
                  id="pwd-new"
                  type="password"
                  placeholder="••••••••"
                  value={passwords.next}
                  onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2F6FED] focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="shrink-0 rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>

          {/* Two-Factor & Sessions */}
          <div className="space-y-4 lg:col-span-5 lg:border-l lg:border-[#F1F5F9] lg:pl-8 dark:lg:border-slate-800">
            <div>
              <h3 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                Two-Factor Authentication
              </h3>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                    twoFactorEnabled
                      ? 'bg-[#E3F9EC] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !twoFactorEnabled;
                    setTwoFactorEnabled(next);
                    showToast(`Two-factor authentication ${next ? 'enabled' : 'disabled'}`);
                  }}
                  className="text-[13px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
                >
                  {twoFactorEnabled ? 'Manage 2FA' : 'Enable 2FA'}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-[#0F172A] dark:text-white">
                  Active Sessions
                </h3>
                {sessions.length > 1 && (
                  <button
                    type="button"
                    onClick={revokeOtherSessions}
                    className="text-[12px] font-medium text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                  >
                    Sign out others
                  </button>
                )}
              </div>
              <div className="mt-1.5 space-y-1.5">
                {sessions.map((s) => (
                  <p key={s.id} className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                    {s.current ? 'Current session: ' : ''}
                    <span className="font-medium text-[#334155] dark:text-slate-200">
                      {s.device}
                    </span>{' '}
                    · {s.location} · {s.lastActive}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        title="Reset Demo Data?"
        message="This will restore all default transactions, budgets, profile details, and preferences back to the initial FineFlow dataset."
        confirmLabel="Reset Data"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setForm({
            fullName: 'Alex Morgan',
            email: 'alex@fineflow.io',
            phone: '+1 (555) 019-2834',
            occupation: 'Product Designer',
          });
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
}
