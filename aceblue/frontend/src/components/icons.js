import {
  BookOpen,
  Shield,
  Landmark,
  HeartPulse,
  VenetianMask,
  Gavel,
  Car,
  Radio,
  Building2,
  Briefcase,
  Flame,
  Users,
  Lock,
  AlertTriangle,
  FileText,
} from 'lucide-react';

export const ICONS = {
  book: BookOpen,
  shield: Shield,
  landmark: Landmark,
  heart: HeartPulse,
  mask: VenetianMask,
  gavel: Gavel,
  car: Car,
  radio: Radio,
  building: Building2,
  briefcase: Briefcase,
  flame: Flame,
  users: Users,
  lock: Lock,
  alert: AlertTriangle,
  file: FileText,
};

export const ICON_OPTIONS = Object.keys(ICONS);

export function getIcon(name) {
  return ICONS[name] || FileText;
}
