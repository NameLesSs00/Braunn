import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { APP_LANGUAGE, type AppLanguage } from './config/appConfig'
import { accountingDe } from './pages/AccountingPages/locales/de'
import { hrmDe } from './pages/HRMPages/locales/de'
import { laundryDe } from './pages/laundry/locales/de'
import { maintenanceDe } from './pages/maintenance/locales/de'
import { nightAuditDe } from './pages/nightAudit/locales/de'
import { pmsDe } from './pages/PMSPages/locales/de'
import { restaurantPosDe } from './pages/POSPages/restaurant/locales/de'
import { purchaseDe } from './pages/PurchasePages/locales/de'
import { systemsDe } from './pages/systems/locales/de'

export const DEFAULT_LOCALE: AppLanguage = APP_LANGUAGE

export const resources = {
  de: {
    accounting: accountingDe,
    hrm: hrmDe,
    laundry: laundryDe,
    maintenance: maintenanceDe,
    nightAudit: nightAuditDe,
    pms: pmsDe,
    purchase: purchaseDe,
    restaurantPOS: restaurantPosDe,
    systems: systemsDe,
  },
  en: {
    accounting: { text: {} },
    hrm: { text: {} },
    laundry: { text: {} },
    maintenance: { text: {} },
    nightAudit: { text: {} },
    pms: { text: {} },
    purchase: { text: {} },
    restaurantPOS: { text: {} },
    systems: { text: {} },
  },
} as const

i18n.use(initReactI18next).init({
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  resources,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
})

export default i18n
