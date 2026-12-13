import { useEffect, useState } from 'react'
import { CalendarCheck, CheckCircle2, Clock3, Ticket, XCircle } from 'lucide-react'
import { api } from '../api'

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await api.listBookings())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const cancel = async (id) => {
    setCancellingId(id)
    setError('')
    try {
      await api.cancelBooking(id)
      setNotice('Booking cancelled. Your seats have been released.')
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 lg:px-8 lg:py-20">
      <div className="mb-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">Your schedule</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">My bookings</h1>
        <p className="mt-3 text-slate-500">Every ticket you have booked, in one place.</p>
      </div>

      {notice && <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 font-semibold text-emerald-700">{notice}</div>}
      {error && <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 font-semibold text-rose-700">{error}</div>}

      {loading ? (
        <div className="space-y-4">{[1, 2].map((item) => <div key={item} className="h-44 animate-pulse rounded-[2rem] bg-slate-200" />)}</div>
      ) : bookings.length ? (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const confirmed = booking.status === 'CONFIRMED'
            return (
              <article key={booking.id} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between lg:p-8">
                  <div className="flex gap-5">
                    <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${confirmed ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-400'}`}>
                      <Ticket size={25} />
                    </span>
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${confirmed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {booking.status}
                        </span>
                        <span className="text-xs font-bold text-slate-400">Booking #{booking.id}</span>
                      </div>
                      <h2 className="text-xl font-black">{booking.eventName}</h2>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                        <span className="flex items-center gap-2"><CalendarCheck size={16} /> {formatDate(booking.bookingDateTime)}</span>
                        <span className="flex items-center gap-2"><Clock3 size={16} /> {booking.numberOfTickets} ticket{booking.numberOfTickets > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-5 border-t border-slate-100 pt-5 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                    <div>
                      <p className="text-xs font-semibold text-slate-400">TOTAL PAID</p>
                      <p className="text-2xl font-black">₹{Number(booking.totalPrice).toLocaleString('en-IN')}</p>
                    </div>
                    {confirmed ? (
                      <button type="button" disabled={cancellingId === booking.id} onClick={() => cancel(booking.id)} className="flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50">
                        <XCircle size={17} /> {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    ) : (
                      <span className="flex items-center gap-2 text-sm font-bold text-slate-400"><CheckCircle2 size={17} /> Cancelled</span>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-slate-300 py-20 text-center">
          <Ticket className="mx-auto text-slate-300" size={52} />
          <h2 className="mt-5 text-2xl font-black">No bookings yet</h2>
          <p className="mt-2 text-slate-500">Discover an event and your tickets will appear here.</p>
        </div>
      )}
    </div>
  )
}
