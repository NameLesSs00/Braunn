import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'

export interface AppDatePickerProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  businessDate?: string | null
  allowClear?: boolean
  align?: 'left' | 'right'
  size?: 'sm' | 'md'
  className?: string
  min?: string
  max?: string
  disabled?: boolean
  name?: string
  required?: boolean
  invalid?: boolean
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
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

const POPOVER_WIDTH = 296
const POPOVER_VIEWPORT_MARGIN = 8

function parseYmd(ymd: string | null | undefined): { year: number; month: number; day: number } | null {
  if (!ymd) return null
  const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  if (month < 0 || month > 11 || day < 1 || day > 31) return null
  return { year, month, day }
}

function toYmd(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function formatDisplayDate(ymd: string): string {
  const parsed = parseYmd(ymd)
  if (!parsed) return ''
  const d = new Date(Date.UTC(parsed.year, parsed.month, parsed.day))
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function getTodayYmd(): string {
  const now = new Date()
  return toYmd(now.getFullYear(), now.getMonth(), now.getDate())
}

function normalizeYmd(value: string | null | undefined): string | null {
  const parsed = parseYmd(value)
  return parsed ? toYmd(parsed.year, parsed.month, parsed.day) : null
}

export function AppDatePicker({
  value,
  onChange,
  label,
  placeholder = 'Select date',
  businessDate,
  allowClear = false,
  align = 'right',
  size = 'md',
  className = '',
  min,
  max,
  disabled = false,
  name,
  required = false,
  invalid = false,
}: AppDatePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null)

  const updatePopoverPosition = useCallback(() => {
    const trigger = containerRef.current
    if (!trigger) return

    const rect = trigger.getBoundingClientRect()
    const popoverHeight = popoverRef.current?.offsetHeight ?? 360
    const maxTop = Math.max(
      POPOVER_VIEWPORT_MARGIN,
      window.innerHeight - popoverHeight - POPOVER_VIEWPORT_MARGIN
    )
    const maxLeft = Math.max(
      POPOVER_VIEWPORT_MARGIN,
      window.innerWidth - POPOVER_WIDTH - POPOVER_VIEWPORT_MARGIN
    )
    const preferredTop = rect.bottom + POPOVER_VIEWPORT_MARGIN
    const flippedTop = rect.top - popoverHeight - POPOVER_VIEWPORT_MARGIN
    const needsFlip =
      preferredTop + popoverHeight > window.innerHeight - POPOVER_VIEWPORT_MARGIN &&
      flippedTop >= POPOVER_VIEWPORT_MARGIN
    const top = needsFlip ? flippedTop : preferredTop
    const left = align === 'right' ? rect.right - POPOVER_WIDTH : rect.left

    setPopoverPosition({
      top: Math.min(Math.max(top, POPOVER_VIEWPORT_MARGIN), maxTop),
      left: Math.min(Math.max(left, POPOVER_VIEWPORT_MARGIN), maxLeft),
    })
  }, [align])

  useLayoutEffect(() => {
    if (!open) return
    updatePopoverPosition()
  }, [open, updatePopoverPosition])

  const initialParsed = parseYmd(value) ?? parseYmd(businessDate) ?? parseYmd(getTodayYmd())!
  const [viewYear, setViewYear] = useState(initialParsed.year)
  const [viewMonth, setViewMonth] = useState(initialParsed.month)

  useEffect(() => {
    const parsed = parseYmd(value) ?? parseYmd(businessDate)
    if (parsed) {
      setViewYear(parsed.year)
      setViewMonth(parsed.month)
    }
  }, [value, businessDate, open])

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!containerRef.current?.contains(target) && !popoverRef.current?.contains(target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', updatePopoverPosition)
    window.addEventListener('scroll', updatePopoverPosition, true)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', updatePopoverPosition)
      window.removeEventListener('scroll', updatePopoverPosition, true)
    }
  }, [open, updatePopoverPosition])

  const todayYmd = useMemo(() => getTodayYmd(), [])
  const minYmd = useMemo(() => normalizeYmd(min), [min])
  const maxYmd = useMemo(() => normalizeYmd(max), [max])

  const isDateDisabled = (ymd: string) =>
    disabled || Boolean(minYmd && ymd < minYmd) || Boolean(maxYmd && ymd > maxYmd)

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay()
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate()
    const daysInPrevMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate()

    const cells: Array<{ ymd: string; day: number; inMonth: boolean }> = []

    // Leading days from previous month
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1
      const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear
      const d = daysInPrevMonth - i
      cells.push({ ymd: toYmd(prevYear, prevMonth, d), day: d, inMonth: false })
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ ymd: toYmd(viewYear, viewMonth, d), day: d, inMonth: true })
    }

    // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
    const targetCells = cells.length <= 35 ? 35 : 42
    let nextDay = 1
    while (cells.length < targetCells) {
      const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1
      const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
      cells.push({ ymd: toYmd(nextYear, nextMonth, nextDay), day: nextDay, inMonth: false })
      nextDay++
    }

    return cells
  }, [viewYear, viewMonth])

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const handleSelect = (ymd: string) => {
    if (isDateDisabled(ymd)) return
    onChange(ymd)
    setOpen(false)
  }

  const displayText = value ? formatDisplayDate(value) : ''
  const yearOptions = useMemo(() => {
    const base = viewYear
    const arr: number[] = []
    for (let y = base - 5; y <= base + 5; y++) arr.push(y)
    return arr
  }, [viewYear])

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {name ? <input type="hidden" name={name} value={value} required={required} readOnly /> : null}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={[
          'group inline-flex w-full items-center justify-between gap-2.5 rounded-xl border bg-white text-left transition-all',
          disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
            : invalid
            ? 'border-rose-400 ring-1 ring-rose-200'
            : open
            ? 'border-[#0B4EA2] ring-2 ring-[#0B4EA2]/15'
            : 'border-slate-200 hover:border-slate-300',
          size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm shadow-sm',
        ].join(' ')}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={[
              'grid shrink-0 place-items-center rounded-lg bg-[#EEF4FF] text-[#0B4EA2] transition-colors group-hover:bg-sky-100',
              size === 'sm' ? 'h-6 w-6' : 'h-7 w-7',
            ].join(' ')}
          >
            <CalendarDays className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            {label ? (
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {label}
                {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
              </span>
            ) : null}
            <span
              className={[
                'truncate font-semibold',
                displayText ? 'text-slate-800' : 'text-slate-400',
              ].join(' ')}
            >
              {displayText || placeholder}
            </span>
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {allowClear && value && !disabled ? (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation()
                onChange('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  onChange('')
                }
              }}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          ) : null}
          <ChevronDown
            className={[
              'h-4 w-4 text-slate-400 transition-transform',
              open ? 'rotate-180 text-[#0B4EA2]' : '',
            ].join(' ')}
          />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            style={{
              position: 'fixed',
              top: popoverPosition?.top ?? 0,
              left: popoverPosition?.left ?? 0,
              visibility: popoverPosition ? 'visible' : 'hidden',
            }}
            className="z-[9999] w-[296px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-300/50"
          >
          {/* Month / Year Navigation */}
          <div className="mb-3 flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B4EA2]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                aria-label="Select month"
                className="cursor-pointer rounded-lg border border-transparent bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 hover:border-slate-200 focus:border-[#0B4EA2] focus:outline-none"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                aria-label="Select year"
                className="cursor-pointer rounded-lg border border-transparent bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 hover:border-slate-200 focus:border-[#0B4EA2] focus:outline-none"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B4EA2]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              const isSelected = value === cell.ymd
              const isBusinessDate = Boolean(businessDate && cell.ymd === businessDate)
              const isToday = cell.ymd === todayYmd

              return (
                <button
                  key={cell.ymd}
                  type="button"
                  disabled={isDateDisabled(cell.ymd)}
                  onClick={() => handleSelect(cell.ymd)}
                  className={[
                    'relative grid h-8 w-full place-items-center rounded-lg text-xs transition-all',
                    isSelected
                      ? 'bg-[#0B4EA2] font-bold text-white shadow-sm'
                      : cell.inMonth
                        ? 'font-medium text-slate-700 hover:bg-[#EEF4FF] hover:text-[#0B4EA2]'
                        : 'text-slate-300 hover:bg-slate-50 hover:text-slate-500',
                    !isSelected && isBusinessDate
                      ? 'bg-sky-50 font-bold text-[#0B4EA2] ring-1 ring-[#0B4EA2]/40'
                      : '',
                    !isSelected && !isBusinessDate && isToday
                      ? 'ring-1 ring-slate-300 font-semibold'
                      : '',
                    isDateDisabled(cell.ymd)
                      ? 'cursor-not-allowed text-slate-300 hover:bg-transparent'
                      : '',
                  ].join(' ')}
                >
                  <span>{cell.day}</span>
                  {isBusinessDate && !isSelected && (
                    <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[#0B4EA2]" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Quick Shortcuts Footer */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <div className="flex items-center gap-1.5">
              {businessDate ? (
                <button
                  type="button"
                  disabled={isDateDisabled(businessDate)}
                  onClick={() => handleSelect(businessDate)}
                  className="rounded-lg bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#0B4EA2] transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  Business Date
                </button>
              ) : null}
              <button
                type="button"
                disabled={isDateDisabled(todayYmd)}
                onClick={() => handleSelect(todayYmd)}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                Today
              </button>
            </div>
            {allowClear && value && !disabled ? (
              <button
                type="button"
                onClick={() => {
                  onChange('')
                  setOpen(false)
                }}
                className="text-[11px] font-semibold text-slate-400 hover:text-rose-600"
              >
                Clear
              </button>
            ) : null}
          </div>
          </div>,
          document.body
        )}
    </div>
  )
}
