import { buildDownloadUrl } from "@/helpers/buildDownloadUrl";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getDownloadUrl(fileUrl: string, fileName?: string): string {
  return buildDownloadUrl(fileUrl, fileName);
}