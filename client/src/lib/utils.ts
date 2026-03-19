import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cx(...args: ClassValue[]) {
  return twMerge(clsx(...args));
}

export const focusInput = [
  "focus:ring-2",
  "focus:ring-blue-200 dark:focus:ring-blue-700/30",
  "focus:border-blue-500 dark:focus:border-blue-700",
];

export const focusRing = [
  "outline outline-offset-2 outline-0 focus-visible:outline-2",
  "outline-blue-500 dark:outline-blue-500",
];

export const hasErrorInput = [
  "ring-2",
  "border-red-500 dark:border-red-700",
  "ring-red-200 dark:ring-red-700/30",
];

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'completed':
      return 'text-violet-400 bg-violet-400/10 border-violet-400/20';
    case 'draft':
    default:
      return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
  }
}

export function getDestinationIcon(destination: string): string {
  const d = destination.toLowerCase();
  if (d.includes('beach') || d.includes('island') || d.includes('maldives') || d.includes('bali')) return '🏝️';
  if (d.includes('mountain') || d.includes('alps') || d.includes('himalaya')) return '🏔️';
  if (d.includes('paris') || d.includes('rome') || d.includes('london') || d.includes('europe')) return '🏛️';
  if (d.includes('tokyo') || d.includes('japan') || d.includes('korea') || d.includes('asia')) return '⛩️';
  if (d.includes('new york') || d.includes('usa') || d.includes('america')) return '🗽';
  if (d.includes('dubai') || d.includes('abu dhabi')) return '🕌';
  if (d.includes('safari') || d.includes('africa')) return '🦁';
  if (d.includes('snow') || d.includes('ski') || d.includes('switzerland')) return '🎿';
  return '✈️';
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trim() + '…';
}
