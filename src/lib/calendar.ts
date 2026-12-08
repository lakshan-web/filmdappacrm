// ============================================================================
// Filmdappa CRM — Financial Calendar: October 2026 to December 2030 (51 Months)
// ============================================================================

export interface MonthOption {
  key: string // e.g. "2026-10"
  label: string // e.g. "October 2026"
  monthName: string // e.g. "October"
  shortMonth: string // e.g. "Oct"
  year: number // e.g. 2026
  monthIndex: number // 0-indexed (9 for October)
  startDate: string // "2026-10-01"
  endDate: string // "2026-10-31"
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function generate51Months(): MonthOption[] {
  const result: MonthOption[] = []
  // From October 2026 to December 2030
  for (let y = 2026; y <= 2030; y++) {
    const startM = y === 2026 ? 9 : 0
    const endM = 11
    for (let m = startM; m <= endM; m++) {
      const monthNum = String(m + 1).padStart(2, '0')
      const days = getDaysInMonth(y, m)
      result.push({
        key: `${y}-${monthNum}`,
        label: `${MONTH_NAMES[m]} ${y}`,
        monthName: MONTH_NAMES[m],
        shortMonth: SHORT_MONTH_NAMES[m],
        year: y,
        monthIndex: m,
        startDate: `${y}-${monthNum}-01`,
        endDate: `${y}-${monthNum}-${String(days).padStart(2, '0')}`,
      })
    }
  }
  return result
}

export const FINANCIAL_MONTHS: MonthOption[] = generate51Months()
export const INITIAL_MONTH_KEY = '2026-10'
export const MIN_FINANCIAL_DATE = '2026-10-01'
export const MAX_FINANCIAL_DATE = '2030-12-31'

export function getMonthByKey(key: string): MonthOption {
  return (
    FINANCIAL_MONTHS.find((m) => m.key === key) ||
    FINANCIAL_MONTHS[0]
  )
}

export function getPrevMonthKey(currentKey: string): string | null {
  const idx = FINANCIAL_MONTHS.findIndex((m) => m.key === currentKey)
  if (idx <= 0) return null
  return FINANCIAL_MONTHS[idx - 1].key
}

export function getNextMonthKey(currentKey: string): string | null {
  const idx = FINANCIAL_MONTHS.findIndex((m) => m.key === currentKey)
  if (idx === -1 || idx >= FINANCIAL_MONTHS.length - 1) return null
  return FINANCIAL_MONTHS[idx + 1].key
}

export function isValidFinancialDate(dateStr: string): boolean {
  if (!dateStr || dateStr.length < 10) return false
  const dateOnly = dateStr.slice(0, 10)
  return dateOnly >= MIN_FINANCIAL_DATE && dateOnly <= MAX_FINANCIAL_DATE
}

export function dateIsInMonth(dateStr: string, monthKey: string): boolean {
  if (!dateStr) return false
  return dateStr.startsWith(monthKey)
}

export type DateRangePreset =
  | 'today'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'custom'

export interface DateRange {
  startDate: string
  endDate: string
  preset: DateRangePreset
}

export function toDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getPresetDateRange(
  preset: Exclude<DateRangePreset, 'custom'>,
  now: Date = new Date(),
): DateRange {
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()

  if (preset === 'today') {
    const today = toDateStr(new Date(y, m, d))
    return { startDate: today, endDate: today, preset: 'today' }
  }

  if (preset === 'this_week') {
    const dayOfWeek = now.getDay()
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const start = new Date(y, m, d + diffToMonday)
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
    return {
      startDate: toDateStr(start),
      endDate: toDateStr(end),
      preset: 'this_week',
    }
  }

  if (preset === 'last_month') {
    const start = new Date(y, m - 1, 1)
    const end = new Date(y, m, 0)
    return {
      startDate: toDateStr(start),
      endDate: toDateStr(end),
      preset: 'last_month',
    }
  }

  // 'this_month'
  const start = new Date(y, m, 1)
  const end = new Date(y, m + 1, 0)
  return {
    startDate: toDateStr(start),
    endDate: toDateStr(end),
    preset: 'this_month',
  }
}

export function getDefaultDateRange(): DateRange {
  return getPresetDateRange('this_month')
}

export function dateIsInRange(
  dateStr: string,
  startDate: string,
  endDate: string,
): boolean {
  if (!dateStr) return false
  const dateOnly = dateStr.slice(0, 10)
  return dateOnly >= startDate && dateOnly <= endDate
}

export function formatDateRangeLabel(range: DateRange): string {
  const { startDate, endDate, preset } = range
  if (preset === 'this_month' || preset === 'last_month') {
    const [y, m] = startDate.split('-')
    const mIdx = parseInt(m, 10) - 1
    if (MONTH_NAMES[mIdx]) {
      return `${MONTH_NAMES[mIdx]} ${y}`
    }
  }
  if (startDate === endDate) {
    return formatDateDisplay(startDate)
  }
  return `${formatDateDisplay(startDate)} – ${formatDateDisplay(endDate)}`
}

export interface ChartBucket {
  label: string
  startDate: string
  endDate: string
}

function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1))
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getChartBuckets(
  startDate: string,
  endDate: string,
): ChartBucket[] {
  if (!startDate || !endDate || startDate > endDate) return []
  const start = parseUtcDate(startDate)
  const end = parseUtcDate(endDate)
  const totalDays =
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  if (totalDays <= 14) {
    const buckets: ChartBucket[] = []
    for (let i = 0; i < totalDays; i++) {
      const cur = new Date(start.getTime() + i * 86400000)
      const iso = formatUtcDate(cur)
      const day = cur.getUTCDate()
      const mon = SHORT_MONTH_NAMES[cur.getUTCMonth()] || ''
      buckets.push({
        label: `${day} ${mon}`,
        startDate: iso,
        endDate: iso,
      })
    }
    return buckets
  }

  if (totalDays <= 62) {
    const buckets: ChartBucket[] = []
    let cursor = start.getTime()
    const endMs = end.getTime()
    while (cursor <= endMs) {
      const bStart = new Date(cursor)
      const bEndMs = Math.min(cursor + 6 * 86400000, endMs)
      const bEnd = new Date(bEndMs)
      const sDay = bStart.getUTCDate()
      const eDay = bEnd.getUTCDate()
      const mon = SHORT_MONTH_NAMES[bEnd.getUTCMonth()] || ''
      buckets.push({
        label: sDay === eDay ? `${sDay} ${mon}` : `${sDay}-${eDay} ${mon}`,
        startDate: formatUtcDate(bStart),
        endDate: formatUtcDate(bEnd),
      })
      cursor = bEndMs + 86400000
    }
    return buckets
  }

  const buckets: ChartBucket[] = []
  let y = start.getUTCFullYear()
  let m = start.getUTCMonth()
  const endY = end.getUTCFullYear()
  const endM = end.getUTCMonth()
  const multiYear = y !== endY

  while (y < endY || (y === endY && m <= endM)) {
    const mStart = new Date(Date.UTC(y, m, 1))
    const mEnd = new Date(Date.UTC(y, m + 1, 0))
    const clampedStart = mStart < start ? start : mStart
    const clampedEnd = mEnd > end ? end : mEnd
    const shortMon = SHORT_MONTH_NAMES[m] || ''
    buckets.push({
      label: multiYear ? `${shortMon} ${String(y).slice(2)}` : shortMon,
      startDate: formatUtcDate(clampedStart),
      endDate: formatUtcDate(clampedEnd),
    })
    m += 1
    if (m > 11) {
      m = 0
      y += 1
    }
  }
  return buckets
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '—'
  const parts = dateStr.slice(0, 10).split('-')
  if (parts.length !== 3) return dateStr
  const y = parseInt(parts[0], 10)
  const m = parseInt(parts[1], 10) - 1
  const d = parseInt(parts[2], 10)
  if (isNaN(y) || isNaN(m) || isNaN(d)) return dateStr
  return `${d} ${SHORT_MONTH_NAMES[m] || ''} ${y}`
}

export function formatMoney(value: number, currency: string = 'INR'): string {
  const num = Math.round(value || 0)
  const isNegative = num < 0
  const absNum = Math.abs(num)
  const symbol = currency.includes('USD')
    ? '$'
    : currency.includes('EUR')
      ? '€'
      : currency.includes('GBP')
        ? '£'
        : '₹'
  return `${isNegative ? '-' : ''}${symbol}${absNum.toLocaleString('en-IN')}`
}
