import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr, fmt = "dd 'de' MMMM yyyy") {
  if (!dateStr) return ""
  const date = typeof dateStr === "string" ? parseISO(dateStr) : dateStr
  return format(date, fmt, { locale: es })
}

export function formatTime(timeStr) {
  if (!timeStr) return ""
  return timeStr.slice(0, 5) // "HH:MM"
}

export function formatPhone(phone) {
  if (!phone) return ""
  // +56912345678 → +569 1234 5678
  const clean = phone.replace(/\s/g, "")
  if (clean.startsWith("+569") && clean.length === 12) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8)}`
  }
  return phone
}

export function formatRut(rut) {
  if (!rut) return ""
  const clean = rut.replace(/[^0-9kK]/g, "")
  if (clean.length < 2) return clean
  const body = clean.slice(0, -1)
  const dv = clean.slice(-1).toUpperCase()
  const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  return `${formatted}-${dv}`
}

export const STATUS_LABELS = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
  no_show: "No se presentó",
}

export const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-gray-100 text-gray-700",
  no_show: "bg-orange-100 text-orange-800",
}

export const DAY_NAMES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
