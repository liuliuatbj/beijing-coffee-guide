import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Review } from '../data/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateAverageRating(reviews: Review[]): number {
  if (!reviews.length) return 0;
  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  return Math.round((sum / reviews.length) * 2) / 2;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function generateId(): string {
  return (
    Math.random().toString(36).slice(2, 11) +
    Date.now().toString(36).slice(-4)
  );
}
