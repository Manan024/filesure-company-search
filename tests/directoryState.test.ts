import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { parseCompanies } from '../src/data/companies'
import { defaults, filterResults, readView, viewUrl } from '../src/directoryState'
import { buildIndex } from '../src/search/normalize'
import { searchCompanies } from '../src/search/searchCompanies'

const entries = buildIndex(parseCompanies(readFileSync('public/data/companies.csv', 'utf8')))
const states = [...new Set(entries.map(e => e.company.state))]

test('menu counts respect the query and the opposite filter', () => {
  const matches = searchCompanies(entries, 'Manthan Logistics')
  const view = { ...defaults, state: 'Telangana', status: 'Active' }
  const result = filterResults(matches, view)
  expect(result.total).toBe(2)
  expect(result.states.get('')).toBe(4)
  expect(result.states.get('Rajasthan')).toBe(1)
  expect(result.statuses.get('')).toBe(2)
  expect(result.statuses.get('Active')).toBe(2)
  expect(filterResults(matches, { ...view, state: 'Delhi' }).total).toBe(0)
})

test('links restore the search, filters, sort and page while retaining the deployment path', () => {
  const view = { query: 'Private Limited', state: 'Uttar Pradesh', status: 'Active', sort: 'Highest capital', page: 2 }
  const url = new URL(viewUrl('https://example.org/demo/?ref=test', view))
  expect(url.pathname).toBe('/demo/')
  expect(readView(url.search, states)).toEqual(view)
  expect(viewUrl(url.href, defaults)).toBe('https://example.org/demo/?ref=test')
})

test('invalid links cannot select arbitrary sort functions or impossible pages', () => {
  expect(readView('?sort=constructor&status=Unknown&state=Unknown&page=-2', states)).toEqual(defaults)
  const matches = searchCompanies(entries, '')
  const view = { ...defaults, sort: 'Highest capital' }
  expect(filterResults(matches, view).rows[0]?.company.paidUpCapitalInr).toBe(49900000)
  const last = filterResults(matches, { ...view, page: 999 })
  expect(last.page).toBe(24)
  expect(last.rows.at(-1)?.company.paidUpCapitalInr).toBe(200000)
})
