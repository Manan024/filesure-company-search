import { Database } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loadDirectory, type Directory } from './data/loadDirectory'
import { DirectoryView } from './DirectoryView'

export default function App() {
  const [directory, setDirectory] = useState<Directory | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed) return
    let active = true
    loadDirectory().then(
      result => { if (active) setDirectory(result) },
      error => {
        if (active) {
          console.error(error)
          setFailed(true)
        }
      },
    )
    return () => { active = false }
  }, [failed])

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-8">
          <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-brand">
            <svg aria-hidden="true" width="21" height="24" viewBox="0 0 21 24" fill="currentColor">
              <path d="M0 0h7v7H0zM9 0h12v7H9zM0 9h7v15H0zM9 9h7v7H9z" />
            </svg>
            FILESURE
          </span>
          <span className="hidden border-l border-line pl-5 font-medium sm:block">Company Search</span>
          <span className="ml-auto flex items-center gap-2 text-sm text-muted">
            <Database aria-hidden="true" size={16} /> Sample data
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
        <h1 className="text-center text-[26px] font-bold tracking-tight sm:text-[32px]">
          Find a <span className="text-brand">company</span>
        </h1>
        <p className="mt-1 text-center text-sm text-muted sm:text-base">
          Search by company name, previous name or CIN.
        </p>
        {directory ? <DirectoryView directory={directory} /> : (
        <div role="status" className="mt-8 border-t border-line py-5 text-sm text-muted">
          {failed ? (
            <>
              We couldn’t load the company directory.
              <button className="ml-2 font-semibold text-brand underline" onClick={() => setFailed(false)}>
                Retry
              </button>
            </>
          ) : 'Loading companies…'}
        </div>
        )}
      </main>
    </>
  )
}
