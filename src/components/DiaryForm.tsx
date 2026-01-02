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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-800">My Digital Diary</h1>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
          >
            Logout
          </button>
        </div>
      </header>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-700">Write Your Entry</h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-2">Select Date</label>
                <DatePicker
                  selected={selectedDate}
                  onChange={(date) => setSelectedDate(date || new Date())}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Pour your thoughts here..."
              />
              <button
                onClick={handleSave}
                className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition duration-200 shadow-md"
              >
                Save Entry
              </button>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-700">Recent Entries</h2>
              <div className="space-y-3">
                {recentEntries.map((entry) => (
                  <div
                    key={entry._id}
                    className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition duration-200"
                    onClick={() => {
                      setSelectedDate(new Date(entry.date))
                    }}
                  >
                    <p className="font-medium text-gray-800">{new Date(entry.date).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-600 truncate">{entry.content.substring(0, 50)}...</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}