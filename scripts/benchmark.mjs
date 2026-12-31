import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { parseCompanies } = await vite.ssrLoadModule('/src/data/companies.ts')
  const { buildIndex } = await vite.ssrLoadModule('/src/search/normalize.ts')
  const { searchCompanies } = await vite.ssrLoadModule('/src/search/searchCompanies.ts')
  const { defaults, filterResults } = await vite.ssrLoadModule('/src/directoryState.ts')
  const csv = readFileSync('public/data/companies.csv', 'utf8')
  const start = performance.now()
  const entries = buildIndex(parseCompanies(csv))
  console.log(`Parsed and indexed ${entries.length} companies in ${(performance.now() - start).toFixed(2)} ms`)
  const queries = ['', 'Manthan Logistics', 'Aarohan Foods Pvt Ltd', 'mann', 'mantn logstcs',
    'U63241UP2023PTC100000', 'U63241UP2023PTC100001', 'Zentora Textiles', 'x'.repeat(200)]
  const times = queries.map(() => [])
  for (let round = 0; round < 110; round++) {
    for (const [i, query] of queries.entries()) {
      const start = performance.now()
      filterResults(searchCompanies(entries, query), defaults)
      if (round >= 10) times[i].push(performance.now() - start)
    }
  }
  console.table(queries.map((query, i) => {
    const sorted = times[i].sort((a, b) => a - b)
    return {
      query: query.length > 30 ? '200 characters' : query || 'browse',
      medianMs: ((sorted[49] + sorted[50]) / 2).toFixed(2),
      p95Ms: sorted[94].toFixed(2),
    }
  }))
} finally {
  await vite.close()
}
