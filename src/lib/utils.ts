import { clsx, type ClassValue } from "clsx"

// Simple pass-through since we removed tailwind-merge
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
