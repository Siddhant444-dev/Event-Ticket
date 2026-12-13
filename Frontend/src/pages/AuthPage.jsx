import { useState } from 'react'
import { ArrowRight, Mail, ShieldCheck, Ticket, UserRound } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const { isAuthenticated, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState(location.pathname === '/register' ? 'register' : 'login')
  const [form, setForm] = useState({ username: '', password: '', email: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login({ username: form.username, password: form.password })
      } else {
        await register(form)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    navigate(nextMode === 'register' ? '/register' : '/login', { replace: true })
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 top-20 size-72 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute -right-20 bottom-20 size-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-violet-500"><Ticket /></span>
          <span className="text-xl font-black">Ticketly</span>
        </div>
        <div className="relative max-w-xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-violet-300">Your next great night</p>
          <h1 className="text-6xl font-black leading-[1.05] tracking-tight">Find it. Book it. Be there.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            Concerts, conferences, sports and theatre—all in one beautifully simple place.
          </p>
        </div>
        <div className="relative flex items-center gap-3 text-sm text-slate-400">
          <ShieldCheck size={18} className="text-violet-400" />
          Secure booking powered by JWT authentication
        </div>
      </section>

      <section className="flex items-center justify-center bg-white px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="grid size-11 place-items-center rounded-2xl bg-violet-600 text-white"><Ticket /></span>
            <span className="text-xl font-black">Ticketly</span>
          </div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">
            {mode === 'login' ? 'Welcome back' : 'Join Ticketly'}
          </p>
          <h2 className="mt-3 text-4xl font-black tracking-tight">
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </h2>
          <p className="mt-3 text-slate-500">
            {mode === 'login' ? 'Your next experience is waiting.' : 'Start discovering unforgettable events today.'}
          </p>

          <div className="mt-8 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button type="button" onClick={() => switchMode('login')} className={`rounded-xl py-3 text-sm font-bold transition ${mode === 'login' ? 'bg-white shadow-sm' : 'text-slate-500'}`}>Sign in</button>
            <button type="button" onClick={() => switchMode('register')} className={`rounded-xl py-3 text-sm font-bold transition ${mode === 'register' ? 'bg-white shadow-sm' : 'text-slate-500'}`}>Register</button>
          </div>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === 'register' && (
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">Email address</span>
                <span className="relative block">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="w-full rounded-2xl border border-slate-200 py-4 pl-12 pr-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
                </span>
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Username</span>
              <span className="relative block">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input required minLength={3} maxLength={50} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Your username" className="w-full rounded-2xl border border-slate-200 py-4 pl-12 pr-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Password</span>
              <input required minLength={mode === 'register' ? 6 : 1} maxLength={100} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className="w-full rounded-2xl border border-slate-200 px-4 py-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
            </label>

            {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

            <button disabled={loading} type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-4 font-bold text-white shadow-xl shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:opacity-60">
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
