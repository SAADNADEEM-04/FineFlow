import {
  Home,
  UtensilsCrossed,
  Ticket,
  Zap,
  Bus,
  ShoppingBag,
  TrendingUp,
  Briefcase,
  Laptop,
  Gift,
} from 'lucide-react';
import { getCategoryMeta } from '../data/categories';

const ICON_MAP = {
  Home,
  UtensilsCrossed,
  Ticket,
  Zap,
  Bus,
  ShoppingBag,
  TrendingUp,
  Briefcase,
  Laptop,
  Gift,
};

export default function CategoryIcon({ category, className = 'h-4 w-4', strokeWidth = 1.9 }) {
  const meta = getCategoryMeta(category);
  const Icon = ICON_MAP[meta.icon] || ShoppingBag;
  return <Icon className={className} strokeWidth={strokeWidth} />;
}
