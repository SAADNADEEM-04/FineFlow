export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#2F6FED] shadow-sm shadow-blue-500/25">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M6.5 5.75C6.5 5.06 7.06 4.5 7.75 4.5H17.25C17.94 4.5 18.5 5.06 18.5 5.75V6.95C18.5 7.64 17.94 8.2 17.25 8.2H10.2V10.75H15.2C15.89 10.75 16.45 11.31 16.45 12V13.2C16.45 13.89 15.89 14.45 15.2 14.45H10.2V18.25C10.2 18.94 9.64 19.5 8.95 19.5H7.75C7.06 19.5 6.5 18.94 6.5 18.25V5.75Z"
            fill="white"
          />
        </svg>
      </div>
      {!compact && (
        <span className="text-[19px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-white">
          FineFlow
        </span>
      )}
    </div>
  );
}
