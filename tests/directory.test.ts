import { readFileSync } from 'node:fs'
import { expect, test, vi } from 'vitest'
import { parseCompanies, statuses } from '../src/data/companies'
import { loadDirectory } from '../src/data/loadDirectory'
import { buildIndex, normalizeCin, normalizeName } from '../src/search/normalize'

const csv = readFileSync('public/data/companies.csv', 'utf8')
const companies = parseCompanies(csv)
const index = buildIndex(companies)

test('preserves all records and the audited distribution', () => {
  expect(companies).toHaveLength(600)
  expect(new Set(companies.map(c => c.cin)).size).toBe(600)
  expect(new Set(companies.map(c => c.name)).size).toBe(424)
  expect(companies.filter(c => c.oldName === null)).toHaveLength(510)
  expect(new Set(companies.flatMap(c => c.oldName ? [c.oldName] : [])).size).toBe(86)
  expect(statuses.map(status => companies.filter(c => c.status === status).length))
    .toEqual([339, 91, 85, 85])
  const capital = companies.map(c => c.paidUpCapitalInr)
  expect([Math.min(...capital), Math.max(...capital)]).toEqual([200000, 49900000])
  const dates = companies.map(c => c.incorporated).sort()
  expect([dates[0], dates.at(-1)]).toEqual(['1985-01-05', '2024-12-17'])
})

test('keeps distinct CINs even for identical names, states and statuses', () => {
  const matches = index.filter(({ company, name }) =>
    name.text === 'manthan logistics private limited' &&
    company.state === 'Telangana' && company.status === 'Active')
  expect(matches.map(m => m.company.cin).sort()).toEqual(['U16488TG1997PTC100685', 'U98736TG2000PTC157129'])
})

test('retains former names that also identify current companies', () => {
  const names = new Set(index.map(e => e.name.text))
  expect(index.filter(e => e.oldName && names.has(e.oldName.text))).toHaveLength(53)
  const key = normalizeName('Aarohan Foods Pvt. Ltd.').text
  expect(index.filter(e => e.name.text === key)).toHaveLength(2)
  expect(index.filter(e => e.oldName?.text === key).map(e => e.company.oldName))
    .toEqual(['Aarohan Foods Pvt Ltd', 'Aarohan Foods Pvt Ltd'])
})

test('normalizes query formatting without losing company distinctions', () => {
  expect(normalizeName('  GIRNAR  Infra (India) Ltd. ')).toEqual({
    text: 'girnar infra india limited', compact: 'girnarinfraindialimited',
  })
  expect(normalizeCin('u63241 UP-2023 PTC 100000')).toBe('U63241UP2023PTC100000')
  expect(index.filter(e => e.oldName === null)).toHaveLength(510)
})

const header = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr'
const row = 'U63241UP2023PTC100000,"Example, Limited",,Delhi,2023-07-22,Active,14200000'

test('handles quoted commas, a BOM and blank lines', () => {
  expect(parseCompanies('\uFEFF' + header + '\r\n' + row + '\r\n\r\n')).toMatchObject([
    { name: 'Example, Limited', oldName: null, paidUpCapitalInr: 14200000 },
  ])
})

test.each([
  [header, /empty/i],
  [header.replace('old_name', 'other'), /columns/],
  [header + '\n' + row + '\n' + row, /duplicate CIN/],
  [header + '\n' + row.replace('U63241', 'U'), /invalid CIN/],
  [header + '\n' + row.replace('Delhi', ' '), /missing/],
  [header + '\n' + row.replace('2023-07-22', '2023-02-29'), /date/],
  [header + '\n' + row.replace('Active', 'Unknown'), /status/],
  [header + '\n' + row.replace('14200000', '-1'), /capital/],
  [header + '\n' + row.replace('14200000', ''), /capital/],
  [header + '\n' + row + ',extra', /Invalid CSV/],
] as const)('rejects invalid directory input %#', (input, reason) => {
  expect(() => parseCompanies(input)).toThrow(reason)
})

test('retries failed loads and shares the successful index', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(csv))
  vi.stubGlobal('fetch', fetchMock)
  try {
    await expect(loadDirectory()).rejects.toThrow('503')
    const request = loadDirectory()
    expect(loadDirectory()).toBe(request)
    const directory = await request
    expect(directory.states).toHaveLength(10)
    expect(directory.entries).toHaveLength(600)
    expect(await loadDirectory()).toBe(directory)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  } finally {
    vi.unstubAllGlobals()
  }
})
