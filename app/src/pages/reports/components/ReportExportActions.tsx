import { MdGridOn, MdPictureAsPdf, MdPrint } from 'react-icons/md'
import { showInfoToast } from '../../../shared/ui/toastFeedback'

export function ReportExportActions() {
  return (
    <div className="flex items-center justify-end gap-3 mt-1">
      <button
        type="button"
        onClick={() => showInfoToast('Excel export will be implemented later in the backend.')}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-600 shadow-sm hover:border-green-400 hover:bg-green-50 hover:text-green-600 transition"
      >
        <MdGridOn size={18} className="text-green-600" /> Export Excel
      </button>
      <button
        type="button"
        onClick={() => showInfoToast('PDF export will be implemented later in the backend.')}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-600 shadow-sm hover:border-red-400 hover:bg-red-50 hover:text-red-500 transition"
      >
        <MdPictureAsPdf size={18} className="text-red-500" /> Export PDF
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-600 shadow-sm hover:border-[#0B4EA2] hover:bg-blue-50 hover:text-[#0B4EA2] transition"
      >
        <MdPrint size={18} className="text-[#0B4EA2]" /> Print Report
      </button>
    </div>
  )
}
