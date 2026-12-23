export default function Avatar({ src, name = 'Alex Morgan', size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-24 w-24 text-2xl',
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size] || sizeClasses.md} flex items-center justify-center rounded-full bg-gradient-to-br from-[#2F6FED] to-[#1D4ED8] font-semibold text-white ring-1 ring-slate-200 dark:ring-slate-700 shrink-0 select-none ${className}`}
      aria-label={name}
    >
      {initials || 'AM'}
    </div>
  );
}
