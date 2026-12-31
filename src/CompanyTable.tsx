import { Check, Copy, History } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SearchResult } from './search/searchCompanies'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const capital = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const badges = {
  Active: 'bg-emerald-50 text-emerald-800',
  Amalgamated: 'bg-blue-50 text-blue-800',
  'Strike Off': 'bg-red-50 text-red-800',
  'Under Liquidation': 'bg-amber-50 text-amber-900',
}

function CompanyNumber({ cin }: { cin: string }) {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2400)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(cin)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the CIN to copy manually.')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-1 text-[13px] text-muted">
      <code className="select-all">{cin}</code>
      <button onClick={copy} aria-label={`Copy CIN ${cin}`} title="Copy CIN"
        className="grid size-11 place-items-center rounded-md hover:bg-purple-50 hover:text-brand lg:size-8">
        {feedback === 'Copied' ? <Check size={16} /> : <Copy size={15} />}
      </button>
      <span role="status">{feedback}</span>
    </div>
  )
}

function highlight(name: string, query: string) {
  const value = query.trim().toLowerCase()
  const start = name.toLowerCase().indexOf(value)
  if (!value || start < 0) return name
  const end = start + value.length
  return <>{name.slice(0, start)}<mark className="rounded bg-purple-100 text-purple-900">{name.slice(start, end)}</mark>{name.slice(end)}</>
}

function CompanyRow({ result, query, sharedCorrection }: { result: SearchResult, query: string, sharedCorrection: boolean }) {
  const { company: c, field, match } = result
  return (
    <tr>
      <th scope="row">
        <div className="text-base font-semibold tracking-tight lg:text-[15px]">
          {field === 'name' ? highlight(c.name, query) : c.name}
        </div>
        <CompanyNumber cin={c.cin} />
        {c.oldName && <div className="text-[13px] text-muted">
          Formerly {field === 'oldName' ? highlight(c.oldName, query) : c.oldName}
        </div>}
        {field === 'oldName' && <div className="mt-1 flex items-center gap-1 text-[13px] font-medium text-brand">
          <History size={15} aria-hidden="true" />Matched previous name
        </div>}
        {match === 'close' && !sharedCorrection && <div className="mt-1 text-[13px] font-medium text-amber-900">
          {field === 'cin' ? 'Close CIN match. Verify the number before use.' : 'Close spelling match'}
        </div>}
      </th>
      <td>
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${badges[c.status]}`}>
          <span className="size-1.5 rounded-full bg-current" />{c.status}
        </span>
      </td>
      <td><span className="mobile-label">State</span>{c.state}</td>
      <td><span className="mobile-label">Incorporated</span><time dateTime={c.incorporated}>{date.format(new Date(c.incorporated))}</time></td>
      <td className="font-medium tabular-nums lg:text-right"><span className="mobile-label">Paid-up capital</span>{capital.format(c.paidUpCapitalInr)}</td>
    </tr>
  )
}

export function CompanyTable({ rows, query, sharedCorrection = false }: { rows: SearchResult[], query: string, sharedCorrection?: boolean }) {
  return (
    <div className="lg:overflow-hidden lg:rounded-xl lg:border lg:border-line">
      <table className="companies w-full text-left text-sm" aria-label="Company results">
        <thead className="max-lg:sr-only">
          <tr>
            <th>Company</th><th>Status</th><th>State</th><th>Incorporated</th>
            <th className="text-right">Paid-up capital</th>
          </tr>
        </thead>
        <tbody>{rows.map(row => <CompanyRow key={row.company.cin} result={row} query={query} sharedCorrection={sharedCorrection} />)}</tbody>
      </table>
    </div>
  )
}
