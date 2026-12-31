import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CompanyTable } from '../src/CompanyTable'
import { DirectoryView } from '../src/DirectoryView'
import { parseCompanies } from '../src/data/companies'
import { buildIndex } from '../src/search/normalize'
import { searchCompanies } from '../src/search/searchCompanies'

const entries = buildIndex(parseCompanies(readFileSync('public/data/companies.csv', 'utf8')))
const states = [...new Set(entries.map(entry => entry.company.state))].sort()

test('the initial directory displays 25 records and both filters', () => {
  const html = renderToStaticMarkup(<DirectoryView directory={{ entries, states }} />)
  expect(html).toContain('600 companies')
  expect(html).toContain('1 / 24')
  expect(html.match(/Copy CIN /g)).toHaveLength(25)
  expect(html).toContain('All states')
  expect(html).toContain('All statuses')
  expect(html).toContain('Aarohan Agro Limited')
  expect(html).toContain('₹2,14,00,000')
  expect(html).toContain('10 Jun 2013')
  expect(html).not.toContain('aria-label="Clear search"')
})

function table(query: string) {
  return renderToStaticMarkup(<CompanyTable query={query} rows={searchCompanies(entries, query)} />)
}

test('a former name is highlighted alongside the registered name and CIN', () => {
  const html = table('Harbourly Electricals')
  expect(html).toContain('Manthan Logistics Private Limited')
  expect(html).toContain('U16488TG1997PTC100685')
  expect(html).toContain('Matched previous name')
  expect(html).toContain('Harbourly Electricals</mark>')
})

test('only uncertain matches carry verification guidance', () => {
  expect(table('U63241UP2023PTC100001')).toContain('Close CIN match')
  expect(table('U63241UP2023PTC100000')).not.toContain('Close CIN match')
  expect(table('Manthn Logistcs')).toContain('Close spelling match')
})
