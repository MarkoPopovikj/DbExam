// Tremor Raw cx [v0.0.0]

import clsx, { type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cx(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Tremor Raw focusInput [v0.0.1]

export const focusInput = [
  // base
  "focus:ring-2",
  // ring color
  "focus:ring-primary-200 focus:dark:ring-primary-700/30",
  // border color
  "focus:border-primary-500 focus:dark:border-primary-700",
]

// Tremor Raw focusRing [v0.0.1]

export const focusRing = [
  // base
  "outline outline-offset-2 outline-0 focus-visible:outline-2",
  // outline color
  "outline-primary-500 dark:outline-primary-500",
]

// Tremor Raw hasErrorInput [v0.0.1]

export const hasErrorInput = [
  // base
  "ring-2",
  // border color
  "border-red-500 dark:border-red-700",
  // ring color
  "ring-red-200 dark:ring-red-700/30",
]

// Number formatter function

export const usNumberformatter = (number: number, decimals = 0) =>
  Intl.NumberFormat("us", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .format(Number(number))
    .toString()

export const percentageFormatter = (number: number, decimals = 1) => {
  const formattedNumber = new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number)
  const symbol = number > 0 && number !== Infinity ? "+" : ""

  return `${symbol}${formattedNumber}`
}

export const millionFormatter = (number: number, decimals = 1) => {
  const formattedNumber = new Intl.NumberFormat("en-US", {
    style: "decimal",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number)
  return `${formattedNumber}M`
}

export const formatters = {
  currency: (
    value: number | null | undefined,
    currency: string = "MKD",
  ): string => {
    if (value == null || isNaN(value)) {
      return "-"
    }

    if (currency === "MKD") {
      return `${new Intl.NumberFormat("mk-MK", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value)} ден.`
    }

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "symbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  },

  unit: (value: number): string => usNumberformatter(value),

  date: (value: string | Date | null | undefined): string => {
    if (!value) {
      return "-"
    }

    const date = new Date(value)
    if (isNaN(date.getTime())) {
      return "-"
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date)
  },

  time: (value: string | Date | null | undefined): string => {
    if (!value) {
      return "-"
    }

    const date = new Date(value)
    if (isNaN(date.getTime())) {
      return "-"
    }

    return new Intl.DateTimeFormat("mk-MK", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/Skopje",
    }).format(date)
  },

  dateTime: (value: string | Date | null | undefined): string => {
    if (!value) {
      return "-"
    }

    const date = new Date(value)
    if (isNaN(date.getTime())) {
      return "-"
    }

    return new Intl.DateTimeFormat("mk-MK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/Skopje",
    }).format(date)
  },

  zone: (type: string | null | undefined): string => {
    const normalized = (type ?? "").toLowerCase().trim()

    switch (normalized) {
      case "general":
        return "Општа зона"
      case "residential":
        return "Станбена зона"
      case "commercial":
        return "Деловна зона"
      case "mixed":
        return "Мешана зона"
      case "vip":
        return "VIP зона"
      default:
        return "Непозната зона"
    }
  },

  role: (role: string | null | undefined): string => {
    const normalized = (role ?? "").toLowerCase().trim()

    switch (normalized) {
      case "parking_manager":
        return "Менаџер за паркинг"
      case "parking_attendant":
        return "Паркинг службеник"
      case "admin":
        return "Администратор"
      default:
        return "Непозната улога"
    }
  },
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}
