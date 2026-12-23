import { getCategoryMeta } from '../data/categories';

export default function CategoryBadge({ category }) {
  const meta = getCategoryMeta(category);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-5 ${meta.pillBg} ${meta.pillText}`}
    >
      {meta.label}
    </span>
  );
}
