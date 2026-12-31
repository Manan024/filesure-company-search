import Papa from 'papaparse'

const columns = [
  'company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr',
] as const
type Row = Record<typeof columns[number], string>

export const statuses = ['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation'] as const

export interface Company {
  readonly cin: string
  readonly name: string
  readonly oldName: string | null
  readonly state: string
  readonly incorporated: string
  readonly status: typeof statuses[number]
  readonly paidUpCapitalInr: number
}

export function parseCompanies(csv: string): Company[] {
  const { data, errors, meta } = Papa.parse<Row>(csv, {
    header: true,
    delimiter: ',',
    skipEmptyLines: 'greedy',
    transform: value => value.trim(),
  })
  if (errors.length) throw new Error(`Invalid CSV: ${errors[0]?.message}`)
  if (meta.fields?.length !== columns.length || columns.some(key => !meta.fields?.includes(key))) {
    throw new Error('Unexpected company CSV columns')
  }
  if (!data.length) throw new Error('Empty company directory')

  const seen = new Set<string>()
  return data.map((row, i) => {
    const { company_number: cin, name, state, incorporated, paid_up_capital_inr: capital } = row
    const record = `Company record ${i + 1}`
    if (!name || !state) throw new Error(`${record}: missing name or state`)
    if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(cin)) {
      throw new Error(`${record}: invalid CIN`)
    }
    if (seen.has(cin)) throw new Error(`${record}: duplicate CIN ${cin}`)
    seen.add(cin)

    // Round-trip in UTC to reject dates such as 2023-02-29 that JS rolls forward.
    const date = new Date(incorporated)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(incorporated) || isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== incorporated) {
      throw new Error(`${record}: invalid incorporation date`)
    }
    if (!/^\d+$/.test(capital) || !Number.isSafeInteger(Number(capital))) {
      throw new Error(`${record}: invalid capital`)
    }
    const status = statuses.find(value => value === row.status)
    if (!status) throw new Error(`${record}: unknown status`)
    return {
      cin, name, oldName: row.old_name || null, state, incorporated, status,
      paidUpCapitalInr: Number(capital),
    }
  })
}
