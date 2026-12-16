import { useEffect, useMemo, useState } from 'react'
import DAYS from './data/days.json'
import { exportXlsx, fetchProgress, getKey, saveDay, setKey } from './api'

const STATUSES = ['Not started', 'In progress', 'Completed', 'Needs revision']
const PHASES = [...new Map(DAYS.map((d) => [d.phase, d.phaseTitle]))]
const ytLink = (d) =>
  'https://www.youtube.com/results?search_query=' + encodeURIComponent(d.topic + ' RHEL 9 tutorial')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function Bar({ value, total }) {
  return (
    <div className="bar" title={`${value} of ${total}`}>
      <i style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  )
}

function DayCard({ d, p, editable, open, onToggle, onSave }) {
  const status = p?.status || 'Not started'
  const [notes, setNotes] = useState(p?.notes || '')
  const [busy, setBusy] = useState(false)
  useEffect(() => setNotes(p?.notes || ''), [p?.notes])

  const change = async (body) => {
    setBusy(true)
    try { await onSave(d.day, body) } finally { setBusy(false) }
  }

  return (
    <div className={`card s-${slug(status)}`}>
      <button className="head" onClick={onToggle} aria-expanded={open}>
        <span className="day">Day {d.day}</span>
        <span className="topic">{d.topic}</span>
        <span className={`pill ${slug(status)}`}>{status}</span>
      </button>
      {open && (
        <div className="body">
          <p className="sub">Phase {d.phase}: {d.sub}</p>
          <h4>Deep concepts to master</h4>
          <p>{d.concepts}</p>
          <h4>Hands-on lab / assignment</h4>
          <p>{d.lab}</p>
          <p className="muted">
            Study: {d.video} · <a href={ytLink(d)} target="_blank" rel="noreferrer">search videos ↗</a>
          </p>
          {editable ? (
            <div className="edit">
              <label>
                Status{' '}
                <select value={status} disabled={busy} onChange={(e) => change({ status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <textarea
                rows={3}
                placeholder="Notes / questions (private)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <button className="btn" disabled={busy || notes === (p?.notes || '')} onClick={() => change({ notes })}>
                {busy ? 'Saving…' : 'Save notes'}
              </button>
            </div>
          ) : (
            <p className="muted">Enter your edit key (top right) to update status and notes.</p>
          )}
        </div>
      )}
    </div>
  )
}

const readCache = () => {
  try { return JSON.parse(localStorage.getItem('progressCache') || '{}') } catch { return {} }
}
const DAY_MS = 86400000
const todayStr = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const [progress, setProgress] = useState(readCache) // last known statuses show instantly
  const [editable, setEditable] = useState(false)
  const [online, setOnline] = useState(false)
  const [tries, setTries] = useState(0)
  const [q, setQ] = useState('')
  const [phase, setPhase] = useState('all')
  const [stat, setStat] = useState('all')
  const [open, setOpen] = useState(null)
  const [err, setErr] = useState('')
  const [start, setStart] = useState(() => localStorage.getItem('startDate') || '')

  const load = async () => {
    try {
      const r = await fetchProgress()
      setProgress(r.progress); setEditable(r.editable); setOnline(true); setErr('')
      // keep only statuses in the browser cache (notes stay on the server)
      localStorage.setItem('progressCache', JSON.stringify(Object.fromEntries(
        Object.entries(r.progress).map(([k, v]) => [k, { status: v.status }]))))
    } catch {
      setOnline(false); setTries((t) => t + 1)
    }
  }
  useEffect(() => { load() }, [])
  // The free server sleeps; keep retrying while it wakes up (about 30-60 seconds).
  useEffect(() => {
    if (online || tries === 0 || tries > 20) return
    const t = setTimeout(load, 5000)
    return () => clearTimeout(t)
  }, [online, tries])

  const statusOf = (n) => progress[n]?.status || 'Not started'
  const counts = useMemo(() => {
    const c = Object.fromEntries(STATUSES.map((s) => [s, 0]))
    DAYS.forEach((d) => { c[statusOf(d.day)]++ })
    return c
  }, [progress])

  const list = DAYS.filter((d) =>
    (phase === 'all' || String(d.phase) === phase) &&
    (stat === 'all' || statusOf(d.day) === stat) &&
    (!q || (d.topic + ' ' + d.concepts + ' ' + d.sub + ' ' + d.lab).toLowerCase().includes(q.toLowerCase())),
  )
  const next = DAYS.find((d) => statusOf(d.day) !== 'Completed')
  const planned = start
    ? Math.min(120, Math.max(0, Math.floor((new Date(todayStr()) - new Date(start)) / DAY_MS) + 1))
    : null
  const diff = planned === null ? null : counts['Completed'] - planned
  const pickStart = () => {
    const v = window.prompt('Start date of your 120 days (YYYY-MM-DD):', start || todayStr())
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v.trim())) { localStorage.setItem('startDate', v.trim()); setStart(v.trim()) }
  }

  const onSave = async (day, body) => {
    try {
      const r = await saveDay(day, body)
      setProgress((p) => ({ ...p, [day]: { ...p[day], status: r.status, notes: r.notes } }))
      setErr('')
    } catch (e) {
      setErr(e.status === 401 ? 'Edit key rejected.' : 'Could not save. Is the server awake?')
    }
  }
  const unlock = async () => {
    const k = window.prompt('Enter your edit key (leave empty to lock):', getKey())
    if (k === null) return
    setKey(k.trim()); await load()
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>120-Day RHEL, DevOps &amp; IBM VPC Roadmap</h1>
          <p className="muted">Linux, RHEL, Docker, Nginx, SSL, DNS and Classic-to-VPC migration</p>
        </div>
        <div className="actions">
          <a className="btn alt" href="academy/" style={{ textDecoration: 'none' }}>📚 Lessons</a>
          {editable && <button className="btn alt" onClick={() => exportXlsx().catch(() => setErr('Export failed'))}>Export Excel</button>}
          <button className="btn" onClick={unlock}>{editable && getKey() ? '🔓 Unlocked' : '🔒 Edit key'}</button>
        </div>
      </header>

      {!online && (
        <div className="notice">
          {tries > 20
            ? 'Server not reachable. The roadmap below still works; progress will load when the server is back.'
            : 'Waking up the free server (30 to 60 seconds on first visit). The roadmap is already usable.'}
        </div>
      )}
      {err && <div className="notice err">{err}</div>}

      <section className="panel">
        <div className="stats">
          <div><b>{counts['Completed']}</b><span>Completed</span></div>
          <div><b>{counts['In progress']}</b><span>In progress</span></div>
          <div><b>{counts['Needs revision']}</b><span>Needs revision</span></div>
          <div><b>{120 - counts['Completed']}</b><span>Days left</span></div>
        </div>
        <Bar value={counts['Completed']} total={120} />
        <p className="muted">
          {planned === null
            ? 'Set a start date to compare your progress with a 120-day (4 month) schedule. '
            : `By schedule today is Day ${planned} of 120. You have completed ${counts['Completed']}: ${diff === 0 ? 'exactly on track' : diff > 0 ? `${diff} day(s) ahead` : `${-diff} day(s) behind`}. `}
          <a href="#start" onClick={(e) => { e.preventDefault(); pickStart() }}>{start ? 'change start date' : 'set start date'}</a>
        </p>
        {next && (
          <p>Next up: <a href="#today" onClick={(e) => { e.preventDefault(); setQ(''); setPhase('all'); setStat('all'); setOpen(next.day); setTimeout(() => document.getElementById('day-' + next.day)?.scrollIntoView({ behavior: 'smooth' }), 50) }}>Day {next.day}: {next.topic}</a></p>
        )}
        <div className="phases">
          {PHASES.map(([n, title]) => {
            const ds = DAYS.filter((d) => d.phase === n)
            const done = ds.filter((d) => statusOf(d.day) === 'Completed').length
            return (
              <button key={n} className={`phase ${phase === String(n) ? 'on' : ''}`} onClick={() => setPhase(phase === String(n) ? 'all' : String(n))}>
                <span>P{n}: {title}</span>
                <Bar value={done} total={ds.length} />
                <small>{done}/{ds.length}</small>
              </button>
            )
          })}
        </div>
      </section>

      <div className="filters">
        <input placeholder="Search topic, concept or lab…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={stat} onChange={(e) => setStat(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="muted">{list.length} days</span>
      </div>

      {list.map((d) => (
        <div id={'day-' + d.day} key={d.day}>
          <DayCard d={d} p={progress[d.day]} editable={editable} open={open === d.day}
            onToggle={() => setOpen(open === d.day ? null : d.day)} onSave={onSave} />
        </div>
      ))}
      {!list.length && <p className="muted">No days match your filters.</p>}
      <footer className="muted">Practise only on a lab VM or test VSI. Never experiment on production.</footer>
    </div>
  )
}
