import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ClassValue } from "clsx";

/**
 * Merge Tailwind CSS classes with conflict resolution
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format date for Filipino locale
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("fil-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format time for Filipino locale
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("fil-PH", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Format datetime for Filipino locale
 */
export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

/**
 * Get relative time (e.g., "2 hours ago")
 */
export function getRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return formatDate(d);
}

/**
 * Categorize BP reading
 */
export function categorizeBp(
  systolic: number,
  diastolic: number
): {
  category: "normal" | "elevated" | "high" | "critical";
  color: string;
  message: string;
} {
  if (systolic >= 180 || diastolic >= 120) {
    return {
      category: "critical",
      color: "text-red-600",
      message: "Critical! Seek immediate medical attention.",
    };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return {
      category: "high",
      color: "text-orange-500",
      message: "High blood pressure. Please consult your doctor.",
    };
  }
  if (systolic >= 120 || diastolic >= 80) {
    return {
      category: "elevated",
      color: "text-yellow-600",
      message: "Slightly elevated. Monitor regularly.",
    };
  }
  return {
    category: "normal",
    color: "text-green-600",
    message: "Normal blood pressure. Keep it up!",
  };
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if running in browser
 */
export const isBrowser = typeof window !== "undefined";

/**
 * Safely access localStorage
 */
export const storage = {
  get: (key: string): string | null => {
    if (!isBrowser) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string): void => {
    if (!isBrowser) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  },
  remove: (key: string): void => {
    if (!isBrowser) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};
