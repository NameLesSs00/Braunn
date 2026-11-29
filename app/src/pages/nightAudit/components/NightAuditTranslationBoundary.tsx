import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { DEFAULT_LOCALE } from '../../../i18n'
import { nightAuditDe } from '../locales/de'

type TranslationKey = keyof typeof nightAuditDe.text

const dictionary = nightAuditDe.text
const caseInsensitiveDictionary = Object.entries(dictionary).reduce<Record<string, string>>(
  (acc, [key, value]) => {
    acc[key.toLowerCase()] = value
    return acc
  },
  {}
)
const translatableAttributes = ['placeholder', 'aria-label', 'title', 'alt'] as const

function translateValue(value: string): string {
  const leading = value.match(/^\s*/)?.[0] ?? ''
  const trailing = value.match(/\s*$/)?.[0] ?? ''
  const trimmed = value.trim()
  if (!trimmed) return value
  const exact =
    dictionary[trimmed as TranslationKey] ?? caseInsensitiveDictionary[trimmed.toLowerCase()]
  return exact ? `${leading}${exact}${trailing}` : value
}

function translateTree(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  nodes.forEach((node) => {
    const translated = translateValue(node.nodeValue ?? '')
    if (translated !== node.nodeValue) node.nodeValue = translated
  })
  const selector = translatableAttributes.map((attr) => `[${attr}]`).join(',')
  root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    translatableAttributes.forEach((attr) => {
      const v = el.getAttribute(attr)
      if (!v) return
      const translated = translateValue(v)
      if (translated !== v) el.setAttribute(attr, translated)
    })
  })
}

export function NightAuditTranslationBoundary({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const location = useLocation()

  useEffect(() => {
    if (DEFAULT_LOCALE !== 'de' || !rootRef.current) return
    const root = rootRef.current
    translateTree(root)

    const observer = new MutationObserver(() => translateTree(root))
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...translatableAttributes],
    })
    return () => observer.disconnect()
  }, [location.pathname, location.search])

  return (
    <div ref={rootRef} className="contents">
      {children}
    </div>
  )
}
