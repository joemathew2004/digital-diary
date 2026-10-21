'use client'

import { useState, useEffect } from 'react'
import { signOut } from 'next-auth/react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

interface Entry {
  _id: string
  date: string
  content: string
}

export default function DiaryForm() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [content, setContent] = useState('')
  const [recentEntries, setRecentEntries] = useState<Entry[]>([])

  useEffect(() => {
    // Fetch recent entries
    const fetchRecent = async () => {
      const res = await fetch('/api/entries')
      if (res.ok) {
        const data = await res.json()
        setRecentEntries(data.entries)
      }
    }
    fetchRecent()
  }, [])

  useEffect(() => {
    // Load content for selected date
    const loadContent = async () => {
      const res = await fetch(`/api/entries?date=${selectedDate.toISOString().split('T')[0]}`)
      if (res.ok) {
        const data = await res.json()
        setContent(data.content || '')
      }
    }
    loadContent()
  }, [selectedDate])

  const handleSave = async () => {
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: selectedDate, content })
    })
    if (res.ok) {
      alert('Saved')
      // Refresh recent entries
      const res2 = await fetch('/api/entries')
      if (res2.ok) {
        const data = await res2.json()
        setRecentEntries(data.entries)
      }
    } else {
      alert('Error')
    }
  }

  return (
    <main className="diary-shell min-h-screen px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
      <header className="mb-8 flex items-center justify-between border-b border-emerald-950/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="diary-mark" aria-hidden="true">D</div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">A space of your own</p>
            <h1 className="diary-heading text-2xl font-semibold text-emerald-950 sm:text-3xl">Digital Diary</h1>
          </div>
        </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="rounded-md border border-emerald-900/20 px-4 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-950 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Log out
          </button>
      </header>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-sm text-emerald-900/65">Make a little room for today.</p>
            <h2 className="diary-heading text-3xl font-semibold text-emerald-950 sm:text-4xl">Your pages</h2>
          </div>
          <p className="text-sm font-medium text-emerald-900/70">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="diary-panel p-5 sm:p-7" aria-labelledby="entry-heading">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Daily entry</p>
                  <h3 id="entry-heading" className="diary-heading text-2xl font-semibold text-emerald-950">Write it down</h3>
                </div>
                <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-950 sm:inline-flex">Just for you</span>
              </div>
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-emerald-950" htmlFor="entry-date">Entry date</label>
                <DatePicker
                  id="entry-date"
                  selected={selectedDate}
                  onChange={(date) => setSelectedDate(date || new Date())}
                  className="w-full rounded-md border border-emerald-950/15 bg-white px-4 py-3 text-emerald-950 shadow-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                aria-label="Diary entry"
                className="diary-writing w-full resize-y rounded-md border border-emerald-950/10 px-5 py-4 text-base leading-7 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700/60 focus:ring-2 focus:ring-emerald-700/15 sm:min-h-[390px]"
                placeholder="What would you like to remember about today?"
              />
              <button
                onClick={handleSave}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-emerald-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                <span aria-hidden="true">↳</span> Save entry
              </button>
            </section>
            <aside className="diary-panel p-5 sm:p-6" aria-labelledby="recent-heading">
              <div className="mb-5 flex items-end justify-between gap-2">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Your story so far</p>
                  <h3 id="recent-heading" className="diary-heading text-2xl font-semibold text-emerald-950">Recent entries</h3>
                </div>
                <span className="text-xs text-stone-500">Last 10</span>
              </div>
              <div className="space-y-2">
                {recentEntries.map((entry) => (
                  <button
                    key={entry._id}
                    type="button"
                    className="group relative block w-full rounded-md border border-transparent px-3 py-3 text-left transition hover:border-emerald-900/10 hover:bg-emerald-50/70 focus-visible:border-emerald-900/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                    onClick={() => {
                      setSelectedDate(new Date(entry.date))
                    }}
                    aria-label={`${new Date(entry.date).toLocaleDateString()}: ${entry.content}`}
                  >
                    <span className="block text-sm font-semibold text-emerald-950">{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <span className="mt-1 block truncate text-sm text-stone-600">{entry.content.substring(0, 50)}...</span>
                    <span role="tooltip" className="pointer-events-none invisible absolute bottom-[calc(100%+8px)] right-0 z-20 max-h-56 w-[min(20rem,calc(100vw-3rem))] overflow-y-auto whitespace-pre-wrap rounded-md border border-emerald-950/10 bg-white p-4 text-left text-sm font-normal leading-6 text-stone-800 opacity-0 shadow-xl transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-emerald-800">{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                      {entry.content}
                    </span>
                  </button>
                ))}
                {recentEntries.length === 0 && <p className="rounded-md bg-stone-50 px-4 py-5 text-sm leading-6 text-stone-600">Your entries will appear here as you write them.</p>}
              </div>
            </aside>
          </div>
      </div>
    </main>
  )
}