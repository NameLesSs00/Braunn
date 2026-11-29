import { useEffect, useState } from 'react'
import { Building2, Play } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  fetchAllotmentReleaseAuditsThunk,
  releaseCorporateAllotmentsThunk,
} from '../../../features/nightAudit/nightAuditSlice'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import { formatDateOnly, formatUtcDateTime } from '../utils/nightAuditFormatters'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'

export function CorporateAllotmentsAuditPage() {
  const dispatch = useAppDispatch()
  const { allotmentAudits, lastAllotmentRelease, allotmentsStatus, actionStatus, currentAudit } =
    useAppSelector((state) => state.nightAudit)
  const businessDate = useAppSelector((state) => state.shift.businessDate)

  const [releaseDate, setReleaseDate] = useState(
    businessDate ?? currentAudit?.currentBusinessDate ?? ''
  )
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  useEffect(() => {
    const targetDate = releaseDate || businessDate || currentAudit?.currentBusinessDate || ''
    if (!releaseDate && targetDate) setReleaseDate(targetDate)
    void dispatch(
      fetchAllotmentReleaseAuditsThunk({
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      })
    )
  }, [dispatch, businessDate, currentAudit?.currentBusinessDate, fromDate, toDate, releaseDate])

  const handleReleaseAllotments = async () => {
    const targetDate = releaseDate || businessDate || currentAudit?.currentBusinessDate || undefined
    const res = await dispatch(releaseCorporateAllotmentsThunk(targetDate))
    if (releaseCorporateAllotmentsThunk.fulfilled.match(res)) {
      const r = res.payload.result
      showSuccessToast(
        `Scanned ${r.scannedAllocations} allocation(s); released ${r.totalReleasedRooms} room(s).`
      )
    } else {
      showErrorToast(res.payload, 'Failed to release corporate allotments')
    }
  }

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Corporate Allotment Release</h2>
          <p className="mt-1 text-sm text-slate-500">
            Execute cut-off release scans for unpicked corporate room blocks and review release audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NightAuditDatePicker
            label="Release Date"
            value={releaseDate}
            onChange={setReleaseDate}
            businessDate={businessDate ?? currentAudit?.currentBusinessDate}
          />
          <button
            type="button"
            onClick={handleReleaseAllotments}
            disabled={actionStatus === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#093e82] disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {actionStatus === 'loading' ? 'Scanning...' : 'Release Expired Allotments'}
          </button>
        </div>
      </div>

      {/* Latest Scan Result */}
      {lastAllotmentRelease && (
        <div className="rounded-2xl border border-sky-200 bg-[#EEF4FF]/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#0B4EA2]" />
              <h3 className="text-sm font-bold text-slate-900">
                Latest Release Run — {lastAllotmentRelease.businessDate}
              </h3>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
              <span>Scanned: {lastAllotmentRelease.scannedAllocations}</span>
              <span>Released Blocks: {lastAllotmentRelease.releasedAllocations}</span>
              <span className="text-[#0B4EA2]">
                Total Released Rooms: {lastAllotmentRelease.totalReleasedRooms}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Audit Log Filter + Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-900">Allotment Release Audit History</h3>
          <div className="flex flex-wrap items-center gap-2">
            <NightAuditDatePicker
              size="sm"
              placeholder="From date"
              value={fromDate}
              onChange={setFromDate}
              businessDate={businessDate ?? currentAudit?.currentBusinessDate}
              allowClear
            />
            <span className="text-xs text-slate-400">to</span>
            <NightAuditDatePicker
              size="sm"
              placeholder="To date"
              value={toDate}
              onChange={setToDate}
              businessDate={businessDate ?? currentAudit?.currentBusinessDate}
              allowClear
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Allotment</th>
                <th className="px-4 py-3">Stay Date</th>
                <th className="px-4 py-3">Release Date</th>
                <th className="px-4 py-3 text-right">Released Rooms</th>
                <th className="px-4 py-3">Released At</th>
                <th className="px-4 py-3">Released By</th>
                <th className="px-6 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allotmentAudits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    {allotmentsStatus === 'loading'
                      ? 'Loading allotment release audits...'
                      : 'No corporate allotment release records found.'}
                  </td>
                </tr>
              ) : (
                allotmentAudits.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-semibold text-slate-800">
                      Corporate Block #{idx + 1}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{formatDateOnly(row.stayDate)}</td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {formatDateOnly(row.releaseDate)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-[#0B4EA2]">
                      {row.releasedRooms}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatUtcDateTime(row.releasedAtUtc)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{row.releasedBy || 'System'}</td>
                    <td className="px-6 py-3.5 text-slate-500">{row.notes || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
