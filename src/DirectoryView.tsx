import { ArrowRight, ChevronLeft, ChevronRight, Link2, Search, SearchX, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CompanyTable } from './CompanyTable'
import { statuses } from './data/companies'
import { defaults, filterResults, pageSize, readView, sorts, viewUrl, type View } from './directoryState'
import type { Directory } from './data/loadDirectory'
import { MAX_QUERY_LENGTH, searchCompanies, suggestedName } from './search/searchCompanies'

const examples = ['Manthan Logistics', 'Aarohan Foods', 'U63241UP2023PTC100000']

export function DirectoryView({ directory }: { directory: Directory }) {
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLElement>(null)
  const [view, setView] = useState(() => typeof window === 'undefined'
    ? defaults : readView(window.location.search, directory.states))
  const { query, state, status, sort } = view
  const typing = useRef(false)
  const [feedback, setFeedback] = useState('')
  const invalid = query.length > MAX_QUERY_LENGTH
  const searching = Boolean(query.trim())
  const sortBy = sort || (searching ? 'Relevance' : 'Name A–Z')
  const matches = useMemo(() => searchCompanies(directory.entries, query), [directory, query])
  const suggestion = suggestedName(matches)
  const { states: stateCounts, statuses: statusCounts, total, page, pages, offset, rows } =
    filterResults(matches, view)
  function optionLabel(label: string, count = 0) {
    return invalid ? label : `${label} (${count})`
  }

  useEffect(() => {
    function restore() {
      typing.current = false
      setView(readView(window.location.search, directory.states))
    }
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        input.current?.select()
      }
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('keydown', shortcut)
    }
  }, [directory.states])

  useEffect(() => {
    const url = viewUrl(location.href, { ...view, page })
    if (url !== location.href) history.replaceState(null, '', url)
    setFeedback('')
  }, [view, page])

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2500)
    return () => clearTimeout(timer)
  }, [feedback])

  function update(patch: Partial<View>, editing = false) {
    const next = { ...view, page: 1, ...patch }
    const url = viewUrl(location.href, next)
    // One history entry per typing session, not one per keystroke.
    if (url !== location.href) {
      if (editing && typing.current) history.replaceState(null, '', url)
      else history.pushState(null, '', url)
    }
    typing.current = editing
    setView(next)
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      setFeedback('Link copied')
    } catch {
      setFeedback('Copy the URL from your address bar.')
    }
  }
  function changeQuery(text: string) {
    update({ query: text })
    input.current?.focus()
  }
  function clearFilters() {
    update({ state: '', status: '' })
    input.current?.focus()
  }
  function showPage(next: number) {
    update({ page: next })
    results.current?.focus({ preventScroll: true })
    results.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <form role="search" className="mx-auto mt-6 flex max-w-[760px] items-center rounded-xl border border-slate-300 p-1.5 pl-3 shadow-sm focus-within:border-brand focus-within:ring-3 focus-within:ring-purple-100"
        onSubmit={event => { event.preventDefault(); if (!invalid) showPage(1) }}>
        <Search className="mr-2 shrink-0 text-muted" size={20} aria-hidden="true" />
        <input ref={input} className="min-w-0 flex-1 text-base outline-none! placeholder:text-slate-500"
          aria-label="Company name, previous name or CIN" placeholder="Company name or CIN"
          aria-invalid={invalid} aria-describedby={invalid ? 'limit' : undefined}
          aria-keyshortcuts="Control+k Meta+k" onBlur={() => { typing.current = false }}
          onKeyDown={e => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) changeQuery('') }}
          value={query} onChange={event => update({ query: event.target.value }, true)} />
        {query && <button className="grid size-11 shrink-0 place-items-center text-muted" type="button"
          aria-label="Clear search" onClick={() => changeQuery('')}><X size={18} /></button>}
        <button className="grid h-11 min-w-11 place-items-center rounded-lg bg-brand font-semibold text-white hover:bg-[#713780] sm:px-6" aria-label="Search">
          <span className="hidden sm:block">Search</span><ArrowRight className="sm:hidden" size={20} />
        </button>
      </form>
      {invalid && <p id="limit" role="alert" className="mt-3 text-center text-sm text-red-800">
        Shorten your search to {MAX_QUERY_LENGTH} characters or fewer.
      </p>}
      {!searching && !invalid && <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[13px] text-muted">
        Try
        {examples.map(example => <button key={example} onClick={() => changeQuery(example)}
          className="rounded-md border border-purple-200 px-2.5 py-1.5 font-medium text-brand hover:bg-purple-50 last:hidden sm:last:block">
          {example}
        </button>)}
      </div>}
      <div className="filters mt-7 flex flex-wrap items-center gap-3">
        <select aria-label="State" value={state} onChange={e => update({ state: e.target.value })}>
          <option value="">{optionLabel('All states', stateCounts.get(''))}</option>
          {directory.states.map(value => <option key={value} value={value}>{optionLabel(value, stateCounts.get(value))}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={e => update({ status: e.target.value })}>
          <option value="">{optionLabel('All statuses', statusCounts.get(''))}</option>
          {statuses.map(value => <option key={value} value={value}>{optionLabel(value, statusCounts.get(value))}</option>)}
        </select>
        {(state || status) && <button className="text-sm font-medium text-brand hover:underline" onClick={clearFilters}>Clear filters</button>}
        {!invalid && (searching || state || status || sort || page > 1) &&
          <button className="ml-auto flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand hover:underline" onClick={copyLink}>
            <Link2 size={16} aria-hidden="true" /><span aria-live="polite">{feedback || 'Copy link'}</span>
          </button>}
      </div>
      <section hidden={invalid} ref={results} tabIndex={-1} aria-label="Results" className="mt-4 scroll-mt-3">
        {total > 0 && suggestion && (
          <div role="status" className="mb-2 rounded-lg bg-purple-50 px-4 py-3 text-sm text-ink [overflow-wrap:anywhere]">
            Showing close matches for “{query.trim()}”.{' '}
            Did you mean{' '}
            <button className="font-semibold text-brand underline underline-offset-2 hover:text-purple-950"
              onClick={() => changeQuery(suggestion)}>{suggestion}</button>?
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <p role="status" className="font-semibold">{total} {total === 1 ? 'company' : 'companies'}</p>
          {total > 1 && <label className="text-sm text-muted">Sort by{' '}
            <select aria-label="Sort by" className="h-11 font-medium text-brand" value={sortBy}
              onChange={e => update({ sort: e.target.value === 'Relevance' ? '' : e.target.value })}>
              {searching && <option>Relevance</option>}
              {Object.keys(sorts).map(value => <option key={value}>{value}</option>)}
            </select>
          </label>}
        </div>
        {total > 0 ? <CompanyTable rows={rows} query={query} sharedCorrection={Boolean(suggestion)} /> :
          !invalid && <div className="rounded-xl border border-line px-4 py-12 text-center">
            <SearchX className="mx-auto mb-4 rounded-full bg-purple-50 p-4 text-brand" size={64} aria-hidden="true" />
            <h2 className="text-xl font-bold">{matches.length ? 'No matches with these filters' : 'No companies found'}</h2>
            <p className="mt-2 text-muted">{matches.length
              ? `${matches.length} ${matches.length === 1 ? 'company matches' : 'companies match'} outside your filters.`
              : 'Check the spelling or try a shorter name or CIN.'}</p>
            <button className="mt-5 rounded-lg border border-brand px-5 py-2.5 font-medium text-brand hover:bg-purple-50"
              onClick={matches.length ? clearFilters : () => changeQuery('')}>
              {matches.length ? 'Clear filters' : 'Clear search'}
            </button>
          </div>}
        {pages > 1 && <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm sm:justify-end">
          <span className="mr-auto hidden text-muted sm:block">Showing {offset + 1}–{Math.min(offset + pageSize, total)} of {total}</span>
          <button disabled={page === 1} onClick={() => showPage(page - 1)}><ChevronLeft size={16} />Previous</button>
          {page} / {pages}
          <button disabled={page === pages} onClick={() => showPage(page + 1)}>Next<ChevronRight size={16} /></button>
        </nav>}
      </section>
    </>
  )
}
