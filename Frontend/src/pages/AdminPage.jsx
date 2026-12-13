import { useEffect, useState } from 'react'
import { CalendarDays, Edit3, Plus, Trash2, Users, X } from 'lucide-react'
import { api } from '../api'

const emptyForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'CONCERT',
  eventDateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
}

function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16)
}

function EventFormModal({ event, onClose, onSaved }) {
  const [form, setForm] = useState(
    event
      ? {
          eventCode: event.eventCode,
          name: event.name,
          venue: event.venue,
          category: event.category,
          eventDateTime: toLocalInput(event.eventDateTime),
          ticketPrice: event.ticketPrice,
          seatsAvailable: event.seatsAvailable,
        }
      : emptyForm,
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    setLoading(true)
    setError('')
    const payload = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    }
    try {
      if (event) await api.updateEvent(event.id, payload)
      else await api.createEvent(payload)
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const field = (key, label, props = {}) => (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      <input {...props} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
    </label>
  )

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-5 backdrop-blur-sm">
      <div className="my-6 w-full max-w-2xl rounded-[2rem] bg-white p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">{event ? 'Edit event' : 'New event'}</p>
            <h2 className="mt-2 text-2xl font-black">{event ? 'Update event details' : 'Create an event'}</h2>
          </div>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-xl bg-slate-100"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
          {field('eventCode', 'Event code', { maxLength: 20, placeholder: 'EVT-001' })}
          {field('name', 'Event name', { maxLength: 200, placeholder: 'Summer festival' })}
          {field('venue', 'Venue', { maxLength: 200, placeholder: 'Central Arena' })}
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">Category</span>
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500">
              {['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          {field('eventDateTime', 'Event date & time', { type: 'datetime-local' })}
          {field('ticketPrice', 'Ticket price (₹)', { type: 'number', min: '0.01', step: '0.01' })}
          {field('seatsAvailable', 'Seats available', { type: 'number', min: '1', step: '1' })}
          {error && <div className="sm:col-span-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}
          <div className="flex gap-3 sm:col-span-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-3 font-bold text-slate-600">Cancel</button>
            <button disabled={loading} type="submit" className="flex-1 rounded-xl bg-violet-600 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-60">{loading ? 'Saving...' : event ? 'Save changes' : 'Create event'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AddSeatsModal({ event, onClose, onSaved }) {
  const [seats, setSeats] = useState(50)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.addSeats(event.id, seats)
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-5 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[2rem] bg-white p-7 shadow-2xl">
        <h2 className="text-2xl font-black">Add seats</h2>
        <p className="mt-2 text-sm text-slate-500">{event.name} currently has {event.seatsAvailable} seats.</p>
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-bold">Seats to add</span>
          <input type="number" min="1" required value={seats} onChange={(e) => setSeats(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500" />
        </label>
        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-3 font-bold">Cancel</button>
          <button disabled={loading} type="submit" className="flex-1 rounded-xl bg-violet-600 py-3 font-bold text-white disabled:opacity-60">{loading ? 'Adding...' : 'Add seats'}</button>
        </div>
      </form>
    </div>
  )
}

export default function AdminPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(undefined)
  const [addingSeats, setAddingSeats] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setEvents(await api.listEvents())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.name}"? This only works if it has no booking history.`)) return
    try {
      await api.deleteEvent(event.id)
      setNotice('Event deleted.')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const saved = async () => {
    setEditing(undefined)
    setAddingSeats(null)
    setNotice('Event saved successfully.')
    await load()
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">Admin console</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Manage events</h1>
          <p className="mt-3 text-slate-500">Create, update, and control ticket inventory.</p>
        </div>
        <button type="button" onClick={() => setEditing(null)} className="flex items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-4 font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"><Plus size={19} /> Create event</button>
      </div>

      {notice && <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 font-semibold text-emerald-700">{notice}</div>}
      {error && <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 font-semibold text-rose-700">{error}</div>}

      <div className="mt-10 overflow-hidden rounded-[2rem] border border-slate-200 bg-white">
        {loading ? (
          <div className="p-8 text-slate-500">Loading events...</div>
        ) : events.length ? (
          <div className="divide-y divide-slate-100">
            {events.map((event) => (
              <div key={event.id} className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">{event.category}</span>
                    <span className="text-xs font-bold text-slate-400">{event.eventCode}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-black">{event.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                    <span className="flex items-center gap-2"><CalendarDays size={15} /> {new Date(event.eventDateTime).toLocaleString()}</span>
                    <span className="flex items-center gap-2"><Users size={15} /> {event.seatsAvailable} seats</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setAddingSeats(event)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold hover:bg-slate-50"><Plus size={16} /> Add seats</button>
                  <button type="button" onClick={() => setEditing(event)} className="grid size-11 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label={`Edit ${event.name}`}><Edit3 size={17} /></button>
                  <button type="button" onClick={() => remove(event)} className="grid size-11 place-items-center rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50" aria-label={`Delete ${event.name}`}><Trash2 size={17} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">No upcoming events yet.</div>
        )}
      </div>

      {editing !== undefined && <EventFormModal event={editing} onClose={() => setEditing(undefined)} onSaved={saved} />}
      {addingSeats && <AddSeatsModal event={addingSeats} onClose={() => setAddingSeats(null)} onSaved={saved} />}
    </div>
  )
}
