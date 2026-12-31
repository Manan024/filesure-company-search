import { buildIndex } from '../search/normalize'
import { parseCompanies } from './companies'

async function fetchDirectory() {
  const response = await fetch(`${import.meta.env.BASE_URL}data/companies.csv`)
  if (!response.ok) throw new Error(`Directory request failed (${response.status})`)
  const companies = parseCompanies(await response.text())
  return {
    entries: buildIndex(companies),
    states: [...new Set(companies.map(company => company.state))].sort(),
  }
}

export type Directory = Awaited<ReturnType<typeof fetchDirectory>>
let pending: Promise<Directory> | undefined

// Share the initial request across mounts, but allow a fresh request after failure.
export function loadDirectory() {
  pending ??= fetchDirectory().catch(error => {
    pending = undefined
    throw error
  })
  return pending
}
