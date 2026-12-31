import type { Company } from '../data/companies'

export function normalizeName(input: string) {
  const text = input.normalize('NFKC').toLowerCase()
    .replace(/[.'’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .trim()
  return { text, compact: text.replaceAll(' ', '') }
}

export function normalizeCin(input: string) {
  return input.toUpperCase().replace(/[\s-]+/g, '')
}

export function buildIndex(companies: readonly Company[]) {
  function indexName(value: string) {
    const normalized = normalizeName(value)
    return { ...normalized, literal: value.toLowerCase(), words: normalized.text.split(' ') }
  }
  return companies.map(company => ({
    company,
    name: indexName(company.name),
    oldName: company.oldName ? indexName(company.oldName) : null,
  }))
}

export type SearchEntry = ReturnType<typeof buildIndex>[number]
