import {
  BookmarkCheck,
  Bot,
  Compass,
  Grid,
  Home,
  LineChart,
  Scale,
  Search,
  SlidersHorizontal,
  User,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  group: 'primary' | 'account'
}

export const APP_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, group: 'primary' },
  { label: 'Discover', to: '/discover', icon: Compass, group: 'primary' },
  { label: 'AI Search', to: '/search', icon: Search, group: 'primary' },
  { label: 'AI Assistant', to: '/ai-assistant', icon: Bot, group: 'primary' },
  { label: 'Compare', to: '/compare', icon: Scale, group: 'primary' },
  { label: 'Price Tracker', to: '/price-tracking', icon: LineChart, group: 'primary' },
  { label: 'Saved & Cart', to: '/saved', icon: BookmarkCheck, group: 'account' },
  { label: 'Preferences', to: '/preferences', icon: SlidersHorizontal, group: 'account' },
  { label: 'Profile', to: '/profile', icon: User, group: 'account' },
  { label: 'UI Kit', to: '/ui-kit', icon: Grid, group: 'account' },
]

export const MOBILE_BOTTOM_TABS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, group: 'primary' },
  { label: 'Discover', to: '/discover', icon: Compass, group: 'primary' },
  { label: 'Compare', to: '/compare', icon: Scale, group: 'primary' },
  { label: 'Saved', to: '/saved', icon: BookmarkCheck, group: 'account' },
  { label: 'Profile', to: '/profile', icon: User, group: 'account' },
]
