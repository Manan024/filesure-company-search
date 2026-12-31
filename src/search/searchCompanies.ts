import type { Company } from '../data/companies'
import { editDistance } from './distance'
import { normalizeCin, normalizeName, type SearchEntry } from './normalize'

export const MAX_QUERY_LENGTH = 200
export interface SearchResult {
  company: Company
  correction?: string
  field: 'name' | 'oldName' | 'cin' | 'browse'
  match: 'exact' | 'normalized' | 'prefix' | 'words' | 'partial' | 'close' | 'browse'
}

interface Ranked extends SearchResult {
  edits: number
}

const priority = { browse: 0, exact: 1, normalized: 2, prefix: 3, words: 4, partial: 5, close: 6 }

function compare(a: Ranked, b: Ranked) {
  return priority[a.match] - priority[b.match] ||
    a.edits - b.edits ||
    Number(a.field === 'oldName') - Number(b.field === 'oldName') ||
    a.company.name.localeCompare(b.company.name) ||
    a.company.state.localeCompare(b.company.state) ||
    a.company.cin.localeCompare(b.company.cin)
}

// Only relax spelling when the ordinary search found nothing. A sequence
// of retained letters in order is stronger evidence than random substitutions.
function wordDistance(term: string, word: string, relaxed: boolean) {
  const normal = term.length >= 8 ? 2 : 1
  if (!relaxed || word === 'limited' || word === 'private' || word === 'india') {
    return editDistance(term, word, normal)
  }
  const missing = word.length - term.length
  if (missing >= 2 && missing <= 3) {
    let retained = 0
    for (const letter of word) {
      if (letter === term[retained]) retained++
    }
    if (retained === term.length && (term.length >= 5 || term[0] === word[0])) return missing
  }
  const length = Math.max(term.length, word.length)
  const limit = length >= 9 ? 3 : length >= 6 && term.length >= 5 ? 2 : normal
  return editDistance(term, word, limit)
}

function nameMatcher(input: string, relaxed: boolean) {
  const literal = input.toLowerCase()
  const query = normalizeName(input)
  const terms = query.text.split(' ')
  // Hundreds of records reuse the same words. Compute each word pair just once per query.
  const caches = terms.map(() => new Map<string, number>())
  return (entry: SearchEntry, field: 'name' | 'oldName'): Ranked | undefined => {
    const name = entry[field]
    if (!name || !query.text) return
    const hit = (match: Ranked['match'], edits = 0): Ranked =>
      ({ company: entry.company, field, match, edits })
    if (name.literal === literal) return hit('exact')
    if (name.compact === query.compact) return hit('normalized')
    if (name.text.startsWith(query.text) || (terms.length === 1 && name.compact.startsWith(query.compact))) {
      return hit('prefix')
    }
    // A single "L" should find Lotusfield, not every "Limited".
    if (query.text.length <= 2) return
    if (terms.length === 1 && query.text.length >= 4 && name.text.includes(query.text)) {
      return hit('partial')
    }
    if (terms.length > name.words.length) return
    let edits = 0
    const corrected: string[] = []
    const used = new Set<string>()
    for (const [i, term] of terms.entries()) {
      let best = Infinity
      let matched = ''
      for (const word of name.words) {
        if (used.has(word)) continue
        if (word.startsWith(term)) {
          best = 0
          matched = word
          break
        }
        if (term.length < 4) continue
        const cache = caches[i]!
        if (!cache.has(word)) cache.set(word, wordDistance(term, word, relaxed))
        const distance = cache.get(word)!
        if (distance < best) {
          best = distance
          matched = word
        }
      }
      // Every term must match within the same name. Generic suffixes alone
      // cannot rescue an unrelated company name.
      if (!matched) return
      corrected.push(best === 0 ? term : matched)
      used.add(matched)
      edits += best
      if (edits > (relaxed ? 4 : 2)) return
    }
    if (!edits) return hit('words')
    const correction = corrected.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    return { ...hit('close', edits), correction }
  }
}

// Require agreement across all pages, including matches through previous names.
export function suggestedName(matches: readonly SearchResult[]) {
  const candidate = matches[0]?.correction
  if (!candidate || candidate.length > MAX_QUERY_LENGTH) return
  if (matches.every(hit => hit.correction === candidate)) return candidate
}

function matchCin(company: Company, query: string): Ranked | undefined {
  const cin = company.cin
  const hit = (match: Ranked['match']): Ranked =>
    ({ company, field: 'cin', match, edits: Number(match === 'close') })
  if (cin === query) return hit('exact')
  if (cin.startsWith(query)) return hit('prefix')
  if (cin.includes(query)) return hit('partial')
  if (query.length >= 20 && editDistance(query, cin, 1) === 1) return hit('close')
}

export function searchCompanies(entries: readonly SearchEntry[], input: string): SearchResult[] {
  if (input.length > MAX_QUERY_LENGTH) return []
  const query = input.trim()
  const cin = normalizeCin(query)
  const numberQuery = /\d/.test(cin) && /^[A-Z0-9]+$/.test(cin)
  const results: Ranked[] = []
  if (!query) {
    return entries.map<Ranked>(({ company }) =>
      ({ company, field: 'browse', match: 'browse', edits: 0 })).sort(compare)
  }
  if (numberQuery) {
    for (const { company } of entries) {
      const result = matchCin(company, cin)
      if (result?.match === 'exact') return [result]
      if (result) results.push(result)
    }
    return results.sort(compare)
  }
  const hits = searchNames(entries, query, false)
  if (hits.length || query.length < 4) return hits
  return searchNames(entries, query, true)
}

function searchNames(entries: readonly SearchEntry[], query: string, relaxed: boolean) {
  const matchName = nameMatcher(query, relaxed)
  const results: Ranked[] = []
  for (const entry of entries) {
    const current = matchName(entry, 'name')
    const former = matchName(entry, 'oldName')
    const best = current && former
      ? (compare(current, former) <= 0 ? current : former)
      : current ?? former
    if (best) results.push(best)
  }
  return results.sort(compare)
}
