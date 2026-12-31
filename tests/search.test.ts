import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { parseCompanies } from '../src/data/companies'
import { buildIndex } from '../src/search/normalize'
import { searchCompanies, suggestedName } from '../src/search/searchCompanies'

const companies = parseCompanies(readFileSync('public/data/companies.csv', 'utf8'))
const entries = buildIndex(companies)
const search = (input: string) => searchCompanies(entries, input)
const manthan = 'U16488TG1997PTC100685'

test('suggests the shared spelling without changing the user query', () => {
  expect(suggestedName(search('mann'))).toBe('Manthan')
  expect(suggestedName(search('mantn logstcs'))).toBe('Manthan Logistics')
  expect(suggestedName(search('Harbly Electricals'))).toBe('Harbourly Electricals')
})

test('skips corrections for ambiguous, literal, empty and number searches', () => {
  for (const query of ['', 'Manthan', 'Manth', 'zzzzxyzabcd', 'U63241UP2023PTC100001']) {
    expect(suggestedName(search(query))).toBeUndefined()
  }
  expect(suggestedName([...search('mann'), ...search('kaveria')])).toBeUndefined()
})

test.each(['mantn', 'mnthn', 'mxtthan', 'manxxan', 'mntn'])('recovers Manthan for %s without unrelated names', typo => {
  const hits = search(typo)
  expect(hits.map(h => h.company.cin).sort()).toEqual(search('Manthan').map(h => h.company.cin).sort())
  expect(hits.every(h => h.match === 'close')).toBe(true)
})

test('recovers multiple omissions in multi-word and former names', () => {
  expect(search('mantn logstcs')).toHaveLength(7)
  expect(search('mantn logstcs').some(h => h.company.cin === manthan)).toBe(true)
  expect(search('Harbly Electricals').find(h => h.company.cin === manthan))
    .toMatchObject({ field: 'oldName', match: 'close' })
})

test('weak similarities to legal suffixes and unrelated words do not flood the list', () => {
  for (const q of ['limxxed', 'prxxate', 'mango', 'moon', 'ZZZZZ', 'mantn unknown']) {
    expect(search(q).length, q).toBe(0)
  }
})

test('recovers two internal omissions across the directory’s distinct company prefixes', () => {
  const prefixes = new Set(entries.map(entry => entry.name.words[0]!))
  for (const prefix of prefixes) {
    const typo = prefix[0] + prefix.slice(2, 3) + prefix.slice(4)
    const hits = search(typo)
    const expected = companies.filter(c => c.name.toLowerCase().startsWith(prefix))
    expect(hits.map(h => h.company), typo).toEqual(expect.arrayContaining(expected))
  }
})

test('every CIN returns only the exact entity', () => {
  for (const company of companies) {
    expect(search(company.cin.toLowerCase())).toMatchObject([{ company, match: 'exact', field: 'cin' }])
  }
}, 30000)

test('all current and former names return their records in the exact tier', () => {
  for (const company of companies) {
    for (const field of ['name', 'oldName'] as const) {
      const name = company[field]
      if (!name) continue
      const hits = search(name)
      expect(hits.find(h => h.company === company), name).toMatchObject({ field, match: 'exact' })
      expect(hits[0]?.match).toBe('exact')
      expect(new Set(hits.map(h => h.company.cin)).size).toBe(hits.length)
    }
  }
}, 30000)

test('keeps all five exact duplicates ahead of variants', () => {
  const name = 'Manthan Logistics Private Limited'
  const hits = search(name)
  expect(hits.slice(0, 5).every(h => h.company.name === name)).toBe(true)
  expect(hits.filter(h => h.match === 'exact')).toHaveLength(5)
  expect(search('Manthan Logistics')).toHaveLength(7)
  expect(search('Manthan Logistics').filter(h =>
    h.company.state === 'Telangana' && h.company.status === 'Active')).toHaveLength(2)
})

test('literal former names precede equivalent abbreviations and preserve match reasons', () => {
  const hits = search('Aarohan Foods Pvt Ltd')
  expect(hits.slice(0, 4).map(h => [h.field, h.match])).toEqual([
    ['oldName', 'exact'], ['oldName', 'exact'], ['name', 'normalized'], ['name', 'normalized'],
  ])
  expect(search('Harbourly Electrcals').find(h => h.company.cin === manthan))
    .toMatchObject({ field: 'oldName', match: 'close' })
})

test.each(['Manthn Logistcs', 'Manthna Logistics', 'Manthaan Logistics', 'Logistics Manthan',
  'ManthanLogistics', '  MANthan   Logistics Pvt. Ltd. ', 'Manth Logi'])('finds %s', query => {
  expect(search(query).some(h => h.company.cin === manthan)).toBe(true)
})

test('supports formatted CINs, registration suffixes and conservative suggestions', () => {
  const cin = 'U63241UP2023PTC100000'
  for (const q of ['u63241 up-2023 ptc 100000', '100000', 'U63241UP2023']) {
    expect(search(q)[0]?.company.cin).toBe(cin)
  }
  for (const q of ['U63241UP2023PTC100001', 'U63241PU2023PTC100000', 'U63241UP2023PC100000']) {
    expect(search(q)).toMatchObject([{ company: { cin }, match: 'close', field: 'cin' }])
  }
  expect(search('U63241UP2023PTC100011')).toEqual([])
})

test('browse is alphabetical, invalid or unrelated input returns nothing', () => {
  const browse = search('  ')
  expect(browse).toHaveLength(600)
  expect(browse[0]?.company.name).toBe('Aarohan Agro Limited')
  for (const query of ['!!!', 'Zentora Textiles', 'zzzzxyzabcd', 'zzz Private Limited',
    'Manthan Harbourly', 'a'.repeat(1000)]) expect(search(query), query).toEqual([])
})

test('recovers a missing second letter in each registered name', () => {
  const misses = companies.filter(company => {
    const typo = company.name.slice(0, 1) + company.name.slice(2)
    return !search(typo).some(h => h.company === company)
  })
  expect(misses).toEqual([])
}, 30000)

test('short prefixes do not match generic suffixes', () => {
  const hits = search('L')
  expect(hits.length).toBeGreaterThan(0)
  expect(hits.every(({ company }) => company.name.startsWith('L') || company.oldName?.startsWith('L')))
    .toBe(true)
})

test('flags a substituted final digit on every full CIN as a close match', () => {
  for (const company of companies) {
    const digit = (Number(company.cin.at(-1)) + 1) % 10
    const query = company.cin.slice(0, -1) + digit
    expect(search(query), query).toMatchObject([{ company, field: 'cin', match: 'close' }])
  }
}, 30000)
