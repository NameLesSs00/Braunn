import { Outlet } from 'react-router-dom'
import { NightAuditTranslationBoundary } from '../../../pages/nightAudit/components/NightAuditTranslationBoundary'
import { NightAuditSidebar } from './NightAuditSidebar'
import { NightAuditHeader } from './NightAuditHeader'

export function NightAuditLayout() {
  return (
    <div className="h-screen overflow-hidden bg-[#F6F8FC]">
      <NightAuditTranslationBoundary>
        <div className="flex h-full">
          <div className="shrink-0">
            <NightAuditSidebar />
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <NightAuditHeader />
            <main className="min-w-0 flex-1 overflow-y-auto px-6 pb-10 sm:px-8">
              <Outlet />
            </main>
          </div>
        </div>
      </NightAuditTranslationBoundary>
    </div>
  )
}
