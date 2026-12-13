import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react'
import { api } from '../api'

const categories = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']

const categoryStyles = {
  CONCERT: 'from-fuchsia-500 to-violet-600',
  CONFERENCE: 'from-cyan-500 to-blue-600',
  SPORTS: 'from-orange-500 to-rose-500',
  THEATRE: 'from-emerald-500 to-teal-600',
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function EventCard({ event, onBook }) {
  const soldOut = event.seatsAvailable <= 0
  const started = new Date(event.eventDateTime) <= new Date()
  const disabled = soldOut || started

  return (
    <article className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
      <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${categoryStyles[event.category]}`}>
        <div className="absolute -right-10 -top-10 size-40 rounded-full border-[24px] border-white/10" />
        <div className="absolute -bottom-16 left-8 size-40 rounded-full bg-white/10 blur-sm" />
        <div className="relative flex h-full flex-col justify-between p-6 text-white">
          <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md">{event.category}</span>
          <Ticket className="size-12 opacity-70 transition group-hover:scale-110" />
        </div>
      </div>
      <div className="p-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">{event.eventCode}</p>
        <h3 className="text-xl font-black tracking-tight">{event.name}</h3>
        <div className="mt-5 space-y-3 text-sm text-slate-500">
          <p className="flex items-center gap-3"><CalendarDays size={17} className="text-violet-500" /> {formatDate(event.eventDateTime)}</p>
          <p className="flex items-center gap-3"><MapPin size={17} className="text-violet-500" /> {event.venue}</p>
          <p className="flex items-center gap-3"><Users size={17} className="text-violet-500" /> {event.seatsAvailable} seats available</p>
        </div>
        <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-5">
          <div>
            <p className="text-xs font-semibold text-slate-400">FROM</p>
            <p className="text-2xl font-black">₹{Number(event.ticketPrice).toLocaleString('en-IN')}</p>
          </div>
          <button
            type="button"
            onClick={() => onBook(event)}
            disabled={disabled}
            className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {soldOut ? 'Sold out' : started ? 'Started' : 'Book now'}
          </button>
        </div>
      </div>
    </article>
  )
}

function BookingModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (eventObject) => {
    eventObject.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.bookEvent(event.id, tickets)
      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-5 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Complete your booking</p>
            <h2 className="mt-2 text-2xl font-black">{event.name}</h2>
          </div>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-500"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="mt-7">
          <label className="block">
            <span className="mb-2 block text-sm font-bold">Number of tickets</span>
            <input type="number" min="1" max={event.seatsAvailable} required value={tickets} onChange={(e) => setTickets(Number(e.target.value))} className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-lg font-bold outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
          </label>
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-violet-50 p-5">
            <span className="text-sm font-semibold text-violet-700">Total</span>
            <span className="text-2xl font-black text-violet-700">₹{(Number(event.ticketPrice) * tickets).toLocaleString('en-IN')}</span>
          </div>
          {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
          <button disabled={loading} type="submit" className="mt-6 w-full rounded-2xl bg-violet-600 py-4 font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:opacity-60">
            {loading ? 'Booking...' : 'Confirm booking'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [notice, setNotice] = useState('')
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    startDate: '',
    endDate: '',
  })

  const loadEvents = async () => {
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
    loadEvents()
  }, [])

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter(Boolean).length,
    [filters],
  )

  const search = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      setEvents(await api.searchEvents(filters))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = async () => {
    setFilters({ name: '', venue: '', category: '', minPrice: '', maxPrice: '', startDate: '', endDate: '' })
    await loadEvents()
  }

  const handleBooked = () => {
    setSelectedEvent(null)
    setNotice('Your tickets are booked! Check My bookings for details.')
    loadEvents()
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-950 px-5 py-20 text-white lg:px-8 lg:py-28">
        <div className="absolute left-[8%] top-10 size-72 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute right-[5%] bottom-0 size-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.22em] text-violet-300"><Sparkles size={16} /> Experiences worth showing up for</p>
          <h1 className="max-w-4xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">Your next unforgettable moment starts here.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Discover live events, choose your seats, and book in seconds.</p>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 lg:px-8">
        <form onSubmit={search} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-300/40 lg:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_.8fr_.8fr_auto]">
            <label className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
              <input value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} placeholder="Search event name" className="w-full rounded-2xl border border-slate-200 py-4 pl-12 pr-4 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
            </label>
            <label className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
              <input value={filters.venue} onChange={(e) => setFilters({ ...filters, venue: e.target.value })} placeholder="Venue" className="w-full rounded-2xl border border-slate-200 py-4 pl-12 pr-4 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
            </label>
            <label className="relative">
              <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="w-full appearance-none rounded-2xl border border-slate-200 py-4 pl-4 pr-10 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100">
                <option value="">All categories</option>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            </label>
            <label className="relative">
              <CircleDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
              <input type="number" min="0" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="Max price" className="w-full rounded-2xl border border-slate-200 py-4 pl-12 pr-4 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
            </label>
            <button type="submit" className="rounded-2xl bg-violet-600 px-7 py-4 font-bold text-white hover:bg-violet-700">Search</button>
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-bold text-slate-500">More filters {activeFilterCount > 0 && `(${activeFilterCount})`}</summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input type="number" min="0" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} placeholder="Minimum price" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500" />
              <input type="datetime-local" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500" />
              <input type="datetime-local" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500" />
              <button type="button" onClick={clearFilters} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Clear filters</button>
            </div>
          </details>
        </form>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">Upcoming</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Events to look forward to</h2>
          </div>
          <span className="hidden rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-700 sm:block">{events.length} events</span>
        </div>

        {notice && <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 font-semibold text-emerald-700">{notice}</div>}
        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 font-semibold text-rose-700">{error}</div>}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => <div key={item} className="h-[420px] animate-pulse rounded-[2rem] bg-slate-200" />)}
          </div>
        ) : events.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => <EventCard key={event.id} event={event} onBook={setSelectedEvent} />)}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-slate-300 py-20 text-center">
            <Ticket className="mx-auto text-slate-300" size={48} />
            <h3 className="mt-4 text-xl font-black">No events found</h3>
            <p className="mt-2 text-slate-500">Try adjusting your filters.</p>
          </div>
        )}
      </section>

      {selectedEvent && <BookingModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onSuccess={handleBooked} />}
    </div>
  )
}
