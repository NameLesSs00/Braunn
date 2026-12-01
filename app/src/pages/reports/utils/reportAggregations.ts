import type { DailyRoomNightSummary } from '../../../models/Report'

export interface AggregatedDailyPoint {
  stayDate: string
  dateLabel: string
  occupancyRate: number
  adr: number
  roomRevenue: number
  occupiedRooms: number
  availableRooms: number
  maintenanceRooms: number
  roomsSold: number
}

export function formatShortYmd(ymd: string): string {
  const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return ymd
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/**
 * Aggregates management/dashboard daily rows by stayDate (since unfiltered calls
 * can return multiple rows per stayDate broken down by roomTypeId).
 */
export function aggregateManagementDaily(
  daily: DailyRoomNightSummary[] | null | undefined,
  maxDays?: number
): AggregatedDailyPoint[] {
  if (!daily || daily.length === 0) return []

  const byDate = new Map<
    string,
    {
      count: number
      firstRow: DailyRoomNightSummary
      roomRevenue: number
      roomsSold: number
      occupiedRooms: number
      physicalRooms: number
      maintenanceRooms: number
      availableRooms: number
    }
  >()

  for (const row of daily) {
    const key = row.stayDate.slice(0, 10)
    const existing = byDate.get(key)
    if (!existing) {
      byDate.set(key, {
        count: 1,
        firstRow: row,
        roomRevenue: row.roomRevenue ?? 0,
        roomsSold: row.roomsSold ?? 0,
        occupiedRooms: row.occupiedRooms ?? 0,
        physicalRooms: row.physicalRooms ?? 0,
        maintenanceRooms: row.maintenanceRooms ?? 0,
        availableRooms: row.availableRooms ?? 0,
      })
    } else {
      existing.count += 1
      existing.roomRevenue += row.roomRevenue ?? 0
      existing.roomsSold += row.roomsSold ?? 0
      existing.occupiedRooms += row.occupiedRooms ?? 0
      existing.physicalRooms += row.physicalRooms ?? 0
      existing.maintenanceRooms += row.maintenanceRooms ?? 0
      existing.availableRooms += row.availableRooms ?? 0
    }
  }

  const sorted = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([stayDate, agg]) => {
      if (agg.count === 1) {
        return {
          stayDate,
          dateLabel: formatShortYmd(stayDate),
          occupancyRate: Number((agg.firstRow.occupancyRate ?? 0).toFixed(1)),
          adr: Number((agg.firstRow.adr ?? 0).toFixed(2)),
          roomRevenue: Number((agg.firstRow.roomRevenue ?? 0).toFixed(2)),
          occupiedRooms: agg.occupiedRooms,
          availableRooms: agg.availableRooms,
          maintenanceRooms: agg.maintenanceRooms,
          roomsSold: agg.roomsSold,
        }
      }

      const sellableCapacity = Math.max(0, agg.physicalRooms - agg.maintenanceRooms)
      const denom = sellableCapacity > 0 ? sellableCapacity : agg.occupiedRooms + agg.availableRooms
      const occupancyRate = denom > 0 ? (agg.occupiedRooms / denom) * 100 : 0
      const adr = agg.roomsSold > 0 ? agg.roomRevenue / agg.roomsSold : 0

      return {
        stayDate,
        dateLabel: formatShortYmd(stayDate),
        occupancyRate: Number(occupancyRate.toFixed(1)),
        adr: Number(adr.toFixed(2)),
        roomRevenue: Number(agg.roomRevenue.toFixed(2)),
        occupiedRooms: agg.occupiedRooms,
        availableRooms: agg.availableRooms,
        maintenanceRooms: agg.maintenanceRooms,
        roomsSold: agg.roomsSold,
      }
    })

  if (maxDays && maxDays > 0 && sorted.length > maxDays) {
    return sorted.slice(-maxDays)
  }
  return sorted
}
