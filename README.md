# FileSure company search

[Open company search](https://manan024.github.io/filesure-company-search/)

Search the 600 fictional Indian companies in the
[FileSure assignment dataset](https://careers.filesure.in/public/data/companies.csv)
by registered name, former name or Corporate Identification Number (CIN).
This is a demonstration project. The records are fictional and cannot verify a real company.

## Try it

| Search | What to look for |
| --- | --- |
| [Manthan Logistics in Telangana](https://manan024.github.io/filesure-company-search/?q=Manthan+Logistics&state=Telangana&status=Active) | Two active companies share a name and state. Compare CINs, dates and capital. |
| [Harbourly Electricals](https://manan024.github.io/filesure-company-search/?q=Harbourly+Electricals&state=Telangana) | The former name explains why Manthan Logistics appears. |
| [mantn logstcs](https://manan024.github.io/filesure-company-search/?q=mantn+logstcs) | Select the suggested spelling to correct both words. |
| [U63241UP2023PTC100001](https://manan024.github.io/filesure-company-search/?q=U63241UP2023PTC100001) | The similar CIN is labelled for verification. |

The directory supports live search, state and status filters, sorting and
25 records per page. Each filter count includes the query and the other filter.
The URL retains the query, state, status, sort and page on refresh. Use Copy
link to share a view on the same host. Search text appears in browser history.
Ctrl+K or Cmd+K selects the search input, Escape clears it and Enter moves
focus to the results.
Company rows adapt to cards on smaller screens. Use the copy icon beside a
CIN to copy the number, or select it manually if clipboard access is blocked.

## Design and architecture

The 600 records contain only 424 distinct current names. Of the 90 records
with a previous name, 53 match a current name after normalization. The CIN
identifies a record throughout the app so these collisions never merge entities.

The CSV is about 61 KB. The React and TypeScript app loads it once and searches
in the browser without a database, remote search service or AI API.

| Module | Responsibility |
| --- | --- |
| [Data](src/data) | Fetch the CSV, validate records with Papa Parse and build the index |
| [Search](src/search) | Normalize, match and rank current names, former names and CINs |
| [Directory state](src/directoryState.ts) | URL parameters, filter counts, sorting and paging |
| [Directory view](src/DirectoryView.tsx) | Search controls, history, suggestions and recovery actions |
| [Company table](src/CompanyTable.tsx) | Responsive records, Indian currency formatting and CIN copying |

### Directory data

Vite serves the unchanged source file from `public/data/companies.csv`.
The loader shares one request per page load and clears failed requests for retry.
The parser requires all seven columns. A blank previous name becomes `null`.
Invalid rows or repeated CINs fail the load so the page cannot silently present a
partial directory. Incorporation dates stay in ISO calendar format and capital
is stored as whole rupees.

Each search entry retains the original company alongside normalized current and
former names. Normalization expands Pvt and Ltd and prepares a second form with
spaces removed. Identical names remain separate records.

The dataset totals in `tests/directory.test.ts` are regression checks for this
particular CSV. Review them when intentionally replacing the dataset.

## Search behaviour

`searchCompanies(entries, input)` returns one result per matching CIN, including
the matched field and match type. Blank input lists all companies alphabetically.
The UI warns when a query exceeds 200 characters and hides the counts until it is shortened.

Literal names rank first, then normalized names, prefixes, word matches,
substrings and spelling suggestions. Equal matches favour the current name.
Each query word must match within one name. Words of 4–7 characters allow
one edit, longer words allow two, with at most two edits overall. Adjacent
swaps count as one. One- and two-character queries only match name prefixes.
When these rules return nothing, a second pass allows up to three omissions
in a word with enough letters retained in order. It can also tolerate two
edits for medium-length words and three for longer words, up to four across
the name. Private, Limited and India keep their original per-word limits.
This fallback never runs on company numbers.
The page offers a spelling correction only when all matching records agree.
Accepting it preserves the selected filters.

The supplied names contain no digits, so digit-containing alphanumeric input
is treated as a company number. An exact CIN returns only that record.
Partial numbers match directly. Near-full numbers can also produce one-edit
suggestions labelled `close`. Revisit this routing if future names contain digits.

## Local development

Use Node.js 20.18 or a newer compatible release with npm.

1. Run `npm ci` to install the locked dependencies.
2. Run `npm run dev` and open the local address printed by Vite.
3. Run `npm test` for the Vitest suite.
4. Run `npm run build` for strict TypeScript checks and the production bundle.
5. Run `npm run preview` to serve the build locally.

The React entry point is in `src/main.tsx`. Theme values live in
`src/index.css`. Geist is bundled locally so the page does not need a
third-party font request.

## Quality checks

- `npm test` runs the dataset, search, state and rendering tests.
- Run `npm run build` before `npm run test:e2e`. Playwright serves the compiled
  app on loopback port 4178. It uses installed Edge on Windows. On other
  platforms install Chromium with `npx playwright install chromium`. Set
  `BROWSER_CHANNEL` to override the default.
- The browser suite checks keyboard controls, validation, history, error
  recovery, former names, CIN warnings and pagination. Layout checks cover
  320–1920px. Axe scans the initial directory, typo results and no-results
  state at 390px and 1366px. Manual keyboard and screen reader review can
  catch issues that automated checks miss.
- `npm run benchmark` measures local CSV parsing and indexing, then search
  and filter computation in Node. It runs ten warm-up rounds followed by
  100 timed samples for each query and reports median and 95th percentile
  milliseconds. Network, React rendering and browser paint are excluded.

## Deployment

The [Pages workflow](.github/workflows/pages.yml) installs the locked
dependencies, runs Vitest and builds with the repository subpath on pushes
to main. Only the generated `dist` directory is served by GitHub Pages.
The Playwright suite runs separately against a local production build.

## AI assistance

Codex assisted with dataset analysis, design, implementation, testing and
documentation. Manual testing of `mantn` exposed a missed match. That query
and the shorter `mann` are covered by [regression tests](tests/search.test.ts).
