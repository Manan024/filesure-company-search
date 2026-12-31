import { statuses, type Company } from './data/companies'
import { MAX_QUERY_LENGTH, type SearchResult } from './search/searchCompanies'

export const pageSize = 25
export const sorts: Record<string, (a: Company, b: Company) => number> = {
  'Name A–Z': (a, b) => a.name.localeCompare(b.name),
  'Name Z–A': (a, b) => b.name.localeCompare(a.name),
  'Newest first': (a, b) => b.incorporated.localeCompare(a.incorporated),
  'Oldest first': (a, b) => a.incorporated.localeCompare(b.incorporated),
  'Highest capital': (a, b) => b.paidUpCapitalInr - a.paidUpCapitalInr,
  'Lowest capital': (a, b) => a.paidUpCapitalInr - b.paidUpCapitalInr,
}

export const defaults = { query: '', state: '', status: '', sort: '', page: 1 }
export type View = typeof defaults

export function readView(search: string, states: readonly string[]): View {
  const params = new URLSearchParams(search)
  const state = params.get('state') ?? ''
  const status = params.get('status') ?? ''
  const sort = params.get('sort') ?? ''
  const page = Number(params.get('page'))
  return {
    query: params.get('q') ?? '',
    state: states.includes(state) ? state : '',
    status: statuses.find(value => value === status) ?? '',
    sort: Object.hasOwn(sorts, sort) ? sort : '',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

export function viewUrl(href: string, view: View) {
  const url = new URL(href)
  const values = {
    q: view.query.length <= MAX_QUERY_LENGTH ? view.query.trim() : '',
    state: view.state, status: view.status, sort: view.sort,
    page: view.page > 1 ? String(view.page) : '',
  }
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  return url.href
}

export function filterResults(matches: SearchResult[], view: View) {
  // Each menu shows the count after applying the opposite filter only.
  const states = new Map<string, number>([['', 0]])
  const statuses = new Map<string, number>([['', 0]])
  function count(counts: Map<string, number>, key: string) {
    counts.set('', (counts.get('') ?? 0) + 1)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const filtered = matches.filter(({ company }) => {
    const inState = !view.state || company.state === view.state
    const hasStatus = !view.status || company.status === view.status
    if (inState) count(statuses, company.status)
    if (hasStatus) count(states, company.state)
    return inState && hasStatus
  })
  const compare = sorts[view.sort]
  if (compare) filtered.sort((a, b) => compare(a.company, b.company))
  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(view.page, pages)
  const offset = (page - 1) * pageSize
  return { states, statuses, total, page, pages, offset, rows: filtered.slice(offset, offset + pageSize) }
}
