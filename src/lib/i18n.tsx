import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type Lang = 'en' | 'tl'

const STORAGE_KEY = 'wheretogo.lang'

/**
 * UI chrome translations. Route/segment names, places and report text are
 * community data and stay as submitted.
 */
const en: Record<string, string> = {
  'nav.search': 'Search',
  'nav.contribute': 'Contribute',
  'nav.review': 'Review',
  'footer.sample': 'Sample data · demo only',

  'hero.title': 'Where to go?',
  'hero.sub': 'Step-by-step commutes, built by riders.',

  'search.from': 'From',
  'search.to': 'To',
  'search.button': 'Search',
  'search.swap': 'Swap',
  'search.ph': 'Pick a place…',
  'search.err.both': 'Enter both places.',
  'search.err.same': 'Pick two different places.',
  'search.nomatch': 'No match — keep typing to search anyway',
  'search.demo': 'demo',

  'how.title': 'How it works',
  'how.1.t': 'Enter your trip',
  'how.1.d': 'Tap From or To and pick a place from the list — or type your own.',
  'how.2.t': 'Compare routes',
  'how.2.d': 'Each route shows total time, fare estimate and how many transfers.',
  'how.3.t': 'Check the badges',
  'how.3.d': 'Green = community confirmed · Yellow = unverified · Red = outdated.',
  'how.4.t': 'Fix what’s wrong',
  'how.4.d': 'Wrong fare or landmark? Send a fix in Contribute, then approve it in Review.',
  'suggested.title': 'Suggested',

  'status.confirmed': 'Community confirmed',
  'status.unverified': 'Unverified',
  'status.outdated': 'Outdated',

  'results.edit': 'Edit',
  'results.routes': '{n} routes',
  'results.route': '{n} route',
  'results.now': 'now',
  'results.rush': 'rush hour',
  'results.sample': 'sample data',
  'results.nowBtn': 'Now',
  'results.rushBtn': 'Rush hour',
  'results.report': 'See something wrong? Report it',
  'results.empty.title': 'No routes found',
  'results.empty.body': 'This demo covers one route:',
  'results.empty.try': 'Try {x}',
  'results.empty.add': 'Add a route',

  'map.title': 'Corridor map',
  'map.caption': 'EDSA · sample · not to scale',

  'card.pick': 'Your pick',
  'card.updated': 'Updated',
  'card.sample': 'Sample',
  'card.duration': 'Duration',
  'card.fare': 'Fare',
  'fare.free': 'Free',
  'card.transfers': 'Transfers',
  'card.transfer1': '1 transfer',
  'card.transferN': '{n} transfers',
  'card.traffic': '+{n} min traffic',
  'card.fixed': 'Fixed',
  'step.landmark': 'Landmark',
  'step.via': 'Via',
  'step.transfer': 'Transfer',

  'contrib.title': 'Contribute',
  'contrib.sub': 'Add a route or fix something wrong.',
  'contrib.tab.segment': 'New segment',
  'contrib.tab.fix': 'Fix a step',
  'contrib.mode': 'Mode',
  'contrib.minutes': 'Minutes *',
  'contrib.titleField': 'Title *',
  'contrib.from': 'From *',
  'contrib.to': 'To *',
  'contrib.landmark': 'Landmark',
  'contrib.fare': 'Fare ₱',
  'contrib.name': 'Your name',
  'contrib.route': 'Route',
  'contrib.step': 'Step *',
  'contrib.problem': 'Problem',
  'contrib.newFare': 'New fare ₱',
  'contrib.whatsWrong': "What's wrong? *",
  'contrib.optional': 'Optional',
  'contrib.submit': 'Submit',
  'contrib.send': 'Send report',
  'contrib.pickStep': 'Pick a step…',
  'contrib.err.fields': 'Fill in the required fields.',
  'contrib.err.step': 'Pick a step and describe the problem.',
  'contrib.err.numbers': 'Enter valid numbers.',
  'contrib.err.fare': 'Enter a valid fare.',
  'contrib.done.title': 'Sent for review',
  'contrib.done.open': 'Open Review',
  'contrib.done.again': 'Add another',

  'review.title': 'Review',
  'review.sub': 'Approve to update the routes.',
  'review.reset': 'Reset',
  'review.pending': 'Pending',
  'review.approved': 'Approved',
  'review.rejected': 'Rejected',
  'review.done': 'Done',
  'review.approve': 'Approve',
  'review.reject': 'Reject',
  'review.clear.title': 'All clear',
  'review.clear.body': 'Nothing to review.',
  'review.clear.link': 'Submit one',
  'review.view': 'View route',
  'type.fix': 'Fix',
  'type.new': 'New',
  'statusWord.approved': 'Approved',
  'statusWord.rejected': 'Rejected',

  'toast.submitted': 'Submitted',
  'toast.submitted.detail': 'Added to the review queue.',
  'toast.reported': 'Reported',
  'toast.reported.detail': 'Sent to the review queue.',
  'toast.rejected': 'Report rejected',
  'toast.rejected.detail': 'The contributor can submit a new report.',
  'toast.approved': 'Correction approved',
  'toast.approved.detail': 'Community data refreshed.',
  'toast.reset': 'Demo data reset',
  'toast.reset.detail': 'Segments, journeys and reports restored to their seed state.',
  'toast.updated': '{name} updated',
}

const tl: Record<string, string> = {
  'nav.search': 'Hanapin',
  'nav.contribute': 'Mag-ambag',
  'nav.review': 'Suriin',
  'footer.sample': 'Sample data · demo lang',

  'hero.title': 'Saan ka pupunta?',
  'hero.sub': 'Hakbang-hakbang na biyahe, gawa ng mga mananakay.',

  'search.from': 'Mula',
  'search.to': 'Papunta',
  'search.button': 'Hanapin',
  'search.swap': 'Palitan',
  'search.ph': 'Pumili ng lugar…',
  'search.err.both': 'Ilagay ang dalawang lugar.',
  'search.err.same': 'Pumili ng magkaibang lugar.',
  'search.nomatch': 'Walang tugma — magpatuloy sa pag-type',
  'search.demo': 'demo',

  'how.title': 'Paano gamitin',
  'how.1.t': 'Ilagay ang biyahe',
  'how.1.d': 'Pindutin ang From o To at pumili ng lugar — o i-type ang sarili mo.',
  'how.2.t': 'Ikumpara ang ruta',
  'how.2.d': 'Bawat ruta: oras, pamasahe, at bilang ng paglipat.',
  'how.3.t': 'Tingnan ang mga badge',
  'how.3.d': 'Berde = kumpirmado · Dilaw = hindi sigurado · Pula = luma na',
  'how.4.t': 'Ayusin ang mali',
  'how.4.d': 'Mali ang detalye? I-send sa Contribute, aprubahan sa Review.',
  'suggested.title': 'Mungkahi',

  'status.confirmed': 'Kumpirmado ng komunidad',
  'status.unverified': 'Hindi pa sigurado',
  'status.outdated': 'Luma na',

  'results.edit': 'Baguhin',
  'results.routes': '{n} ruta',
  'results.route': '{n} ruta',
  'results.now': 'ngayon',
  'results.rush': 'rush hour',
  'results.sample': 'sample data',
  'results.nowBtn': 'Ngayon',
  'results.rushBtn': 'Rush hour',
  'results.report': 'May mali? I-report',
  'results.empty.title': 'Walang nahanap na ruta',
  'results.empty.body': 'Isang ruta lang ang sakop ng demo:',
  'results.empty.try': 'Subukan: {x}',
  'results.empty.add': 'Magdagdag ng ruta',

  'map.title': 'Mapa ng ruta',
  'map.caption': 'EDSA · sample · hindi to scale',

  'card.pick': 'Choice mo',
  'card.updated': 'Na-update',
  'card.sample': 'Sample',
  'card.duration': 'Oras',
  'card.fare': 'Pamasahe',
  'fare.free': 'Libre',
  'card.transfers': 'Mga paglipat',
  'card.transfer1': '1 paglipat',
  'card.transferN': '{n} paglipat',
  'card.traffic': '+{n} min trapiko',
  'card.fixed': 'Naayos',
  'step.landmark': 'Landmark',
  'step.via': 'Dadaan sa',
  'step.transfer': 'Lipat',

  'contrib.title': 'Mag-ambag',
  'contrib.sub': 'Magdagdag ng ruta o ayusin ang mali.',
  'contrib.tab.segment': 'Bagong segment',
  'contrib.tab.fix': 'Ayusin ang hakbang',
  'contrib.mode': 'Uri',
  'contrib.minutes': 'Minuto *',
  'contrib.titleField': 'Pamagat *',
  'contrib.from': 'Mula *',
  'contrib.to': 'Papunta *',
  'contrib.landmark': 'Landmark',
  'contrib.fare': 'Pamasahe ₱',
  'contrib.name': 'Pangalan mo',
  'contrib.route': 'Ruta',
  'contrib.step': 'Hakbang *',
  'contrib.problem': 'Problema',
  'contrib.newFare': 'Bagong pamasahe ₱',
  'contrib.whatsWrong': 'Ano ang mali? *',
  'contrib.optional': 'Opsyonal',
  'contrib.submit': 'I-submit',
  'contrib.send': 'Ipadala ang ulat',
  'contrib.pickStep': 'Pumili ng hakbang…',
  'contrib.err.fields': 'Punan ang mga required na field.',
  'contrib.err.step': 'Pumili ng hakbang at ilarawan ang problema.',
  'contrib.err.numbers': 'Maglagay ng wastong numero.',
  'contrib.err.fare': 'Maglagay ng wastong pamasahe.',
  'contrib.done.title': 'Ipinadala sa pagsusuri',
  'contrib.done.open': 'Buksan ang Suriin',
  'contrib.done.again': 'Magdagdag pa',

  'review.title': 'Suriin',
  'review.sub': 'Aprubahan para ma-update ang mga ruta.',
  'review.reset': 'I-reset',
  'review.pending': 'Naghihintay',
  'review.approved': 'Aprubado',
  'review.rejected': 'Tinanggihan',
  'review.done': 'Tapos',
  'review.approve': 'Aprubahan',
  'review.reject': 'Tanggihan',
  'review.clear.title': 'Walang natitira',
  'review.clear.body': 'Walang i-review.',
  'review.clear.link': 'Mag-submit',
  'review.view': 'Tingnan ang ruta',
  'type.fix': 'Ayos',
  'type.new': 'Bago',
  'statusWord.approved': 'Aprubado',
  'statusWord.rejected': 'Tinanggihan',

  'toast.submitted': 'Na-submit',
  'toast.submitted.detail': 'Idinagdag sa review queue.',
  'toast.reported': 'Na-report',
  'toast.reported.detail': 'Naipadala sa review queue.',
  'toast.rejected': 'Tinanggihan ang ulat',
  'toast.rejected.detail': 'Pwedeng mag-submit muli ang contributor.',
  'toast.approved': 'Na-aprubahan ang correction',
  'toast.approved.detail': 'Na-update ang datos ng komunidad.',
  'toast.reset': 'Na-reset ang demo data',
  'toast.reset.detail': 'Binalik sa seed state ang mga segment, ruta at ulat.',
  'toast.updated': 'Na-update: {name}',
}

const STRINGS: Record<Lang, Record<string, string>> = { en, tl }

/** Module-level language so non-React code (store) can translate at call time. */
let currentLang: Lang = 'en'

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (m, k) =>
    k in vars ? String(vars[k]) : m,
  )
}

export function translate(key: string, vars?: Record<string, string | number>): string {
  const table = STRINGS[currentLang] ?? en
  const template = table[key] ?? en[key] ?? key
  return interpolate(template, vars)
}

/** Readable alias for non-component code. */
export const t = translate

interface LangValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: string, vars?: Record<string, string | number>) => string
}

const LangContext = createContext<LangValue | null>(null)

function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'tl') return saved
  } catch {
    // ignore
  }
  return 'en'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const initial = loadLang()
    currentLang = initial
    return initial
  })

  const setLang = useCallback((l: Lang) => {
    currentLang = l
    setLangState(l)
    try {
      localStorage.setItem(STORAGE_KEY, l)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    currentLang = lang
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LangValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => {
        const table = STRINGS[currentLang] ?? en
        return interpolate(table[key] ?? en[key] ?? key, vars)
      },
    }),
    [lang, setLang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangValue {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within LangProvider')
  return ctx
}
