import {
  Utensils,
  Car,
  ShoppingBasket,
  ShoppingBag,
  Receipt,
  Home,
  HeartPulse,
  Clapperboard,
  GraduationCap,
  Plane,
  Sparkles,
  Users,
  Gift,
  Shield,
  MoreHorizontal,
  Briefcase,
  Laptop,
  Store,
  TrendingUp,
  BadgePercent,
  RotateCcw,
  Tag,
  Wallet,
  Coffee,
  Dumbbell,
  Music,
  Book,
  PiggyBank,
  Smartphone,
  Banknote,
} from 'lucide-react';

// Keyed by the kebab-case `icon` string stored on Category documents (see
// expense-tracker-backend's defaultCategories.js and categoryValidators.js —
// `icon` is a free-text field, not a backend enum). `Tag` is the fallback
// for any name not in this list, so a category never renders with no icon.
const ICON_MAP = {
  utensils: Utensils,
  car: Car,
  'shopping-basket': ShoppingBasket,
  'shopping-bag': ShoppingBag,
  receipt: Receipt,
  home: Home,
  'heart-pulse': HeartPulse,
  clapperboard: Clapperboard,
  'graduation-cap': GraduationCap,
  plane: Plane,
  sparkles: Sparkles,
  users: Users,
  gift: Gift,
  shield: Shield,
  'more-horizontal': MoreHorizontal,
  briefcase: Briefcase,
  laptop: Laptop,
  store: Store,
  'trending-up': TrendingUp,
  'badge-percent': BadgePercent,
  'rotate-ccw': RotateCcw,
  tag: Tag,
  wallet: Wallet,
  coffee: Coffee,
  dumbbell: Dumbbell,
  music: Music,
  book: Book,
  'piggy-bank': PiggyBank,
  smartphone: Smartphone,
  banknote: Banknote,
};

// Curated subset offered in the icon picker — every default-category icon
// plus a few general-purpose extras, not the full lucide set.
export const CATEGORY_ICON_OPTIONS = Object.keys(ICON_MAP);

export function getCategoryIcon(name) {
  return ICON_MAP[name] || Tag;
}

// A dedicated component (not a variable assigned inline) so call sites can
// pick a category's icon without tripping the React Compiler's "component
// created during render" check, which flags a capitalized variable holding
// a conditionally-looked-up component when assigned directly in a parent
// component's own body (as opposed to inside a .map() callback).
export function CategoryIconView({ icon, color, className }) {
  const Icon = getCategoryIcon(icon);
  // getCategoryIcon looks up a stable lucide component reference from
  // ICON_MAP; it never creates a new component identity, so this isn't the
  // unstable-component pattern the rule guards against.
  // eslint-disable-next-line react-hooks/static-components
  return <Icon className={className} style={{ color }} aria-hidden="true" />;
}

// Matches the swatch set offered in the color picker. The backend's
// `color` default (#6366f1) is included so existing/seeded categories that
// never set a custom color still match a named swatch.
export const CATEGORY_COLOR_OPTIONS = [
  '#6366f1',
  '#047857',
  '#0891b2',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#dc2626',
  '#ea580c',
  '#d97706',
  '#65a30d',
  '#0d9488',
  '#475569',
];
