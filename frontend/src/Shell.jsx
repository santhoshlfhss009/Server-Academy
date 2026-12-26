import React, { useEffect, useMemo, useState } from 'react'
import App from './App.jsx'
import DAYS from './data/days.json'
import { LESSONS, TRACK_ORDER, lessonById, lessonForDay } from './content/lessons.js'
import { VIDEOS, tracksForDay } from './content/videos.js'
import { md } from './lib/md.js'
import { PAGES as P1 } from './content/career.js'
import { PAGES2 } from './content/career2.js'
const PAGES = { ...P1, ...PAGES2 }

const KEY = 'academy2'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
function useStore() {
  const [s, setS] = useState(load)
  const upd = (fn) => setS((p) => { const n = fn(structuredClone(p)); try { localStorage.setItem(KEY, JSON.stringify(n)) } catch {} return n })
  return [s, upd]
}
function useRoute() {
  const get = () => (location.hash.replace(/^#/, '') || '/')
  const [r, setR] = useState(get)
  useEffect(() => { const f = () => { setR(get()); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}

function Videos({ tracks, title = 'Videos' }) {
  const seen = new Set()
  return (
    <div className="sh-card">
      <h3>{title}</h3>
      {tracks.map((t) => (VIDEOS[t] || []).map(([name, url]) => {
        if (seen.has(url)) return null
        seen.add(url)
        const search = url.includes('results?search_query')
        return (
          <a key={url} className="vid" href={url} target="_blank" rel="noopener noreferrer">
            <span className="play">{search ? '🔎' : '▶'}</span>
            <span>{name}{search ? ' (YouTube search)' : ''}</span>
          </a>
        )
      }))}
      <p className="muted">Links open YouTube. Videos can be removed or renamed by their owners, so if one is gone use the search link or tell your trainer.</p>
    </div>
  )
}

function Html({ src }) {
  const html = useMemo(() => md(src), [src])
  const onClick = (e) => {
    if (e.target.classList.contains('cp')) {
      const t = e.target.parentElement.querySelector('code').textContent
      navigator.clipboard?.writeText(t); e.target.textContent = 'copied'; setTimeout(() => (e.target.textContent = 'copy'), 1200)
    }
  }
  return <div className="md" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}

const TABS = [['learn', 'Learn'], ['commands', 'Commands'], ['lab', 'Lab'], ['mistakes', 'Mistakes'], ['interview', 'Interview'], ['quiz', 'Quiz'], ['videos', 'Videos']]

function Quiz({ lesson, store, upd }) {
  const [ans, setAns] = useState({})
  const q = lesson.quiz || []
  const done = Object.keys(ans).length === q.length
  const score = q.filter((x, i) => ans[i] === x.a).length
  useEffect(() => { if (done) upd((s) => { (s.l = s.l || {})[lesson.id] = { ...(s.l[lesson.id] || {}), score: Math.round((100 * score) / q.length) }; return s }) }, [done]) // eslint-disable-line
  return (
    <div>
      {q.map((x, i) => (
        <div className="sh-card" key={i}>
          <b>{i + 1}. {x.q}</b>
          {x.o.map((o, j) => {
            const picked = ans[i] !== undefined
            const cls = picked ? (j === x.a ? 'ok' : j === ans[i] ? 'bad' : '') : ''
            return <button key={j} className={'opt ' + cls} disabled={picked} onClick={() => setAns({ ...ans, [i]: j })}>{o}</button>
          })}
          {ans[i] !== undefined && <p className="muted">{ans[i] === x.a ? 'Correct. ' : 'Not quite. '}{x.w}</p>}
        </div>
      ))}
      {done && <div className="notice">Score: {score} / {q.length}. {score === q.length ? 'Perfect.' : 'Re-read the lesson and try again later.'}</div>}
    </div>
  )
}

function Lesson({ id, store, upd }) {
  const l = lessonById(id)
  const [tab, setTab] = useState('learn')
  useEffect(() => setTab('learn'), [id])
  if (!l) return <p>Lesson not found. <a href="#/">Home</a></p>
  const st = (store.l || {})[id] || {}
  const chk = st.chk || {}
  const toggle = (i) => upd((s) => { s.l = s.l || {}; const x = (s.l[id] = s.l[id] || {}); x.chk = x.chk || {}; x.chk[i] = !x.chk[i]; return s })
  const done = (l.checks || []).filter((_, i) => chk[i]).length
  const S = l.sections
  return (
    <div>
      <p className="muted">{l.track} · {l.time}{l.days?.length ? ' · roadmap days ' + (l.days.length > 3 ? l.days[0] + '–' + l.days[l.days.length - 1] : l.days.join(', ')) : ''}</p>
      <h1>{l.title}</h1>
      <div className="tabs">{TABS.map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{n}</button>)}</div>
      {tab === 'learn' && <><Html src={S.intro} /><Html src={S.concept} />{S.why && <Html src={'## Why admins need it\n' + S.why} />}</>}
      {tab === 'commands' && <Html src={S.commands} />}
      {tab === 'lab' && <>
        <Html src={S.labs} />
        <div className="sh-card"><h3>Lab checklist ({done}/{(l.checks || []).length})</h3>
          {(l.checks || []).map((c, i) => <label key={i} className="chk"><input type="checkbox" checked={!!chk[i]} onChange={() => toggle(i)} /> {c}</label>)}
        </div>
        <Html src={'## Daily assignment\n' + S.assignment} />
      </>}
      {tab === 'mistakes' && <Html src={'## Common mistakes and troubleshooting\n' + S.mistakes} />}
      {tab === 'interview' && <>{(l.interview || []).map(([q, a], i) => (
        <details className="sh-card" key={i}><summary><b>{i + 1}. {q}</b></summary><p>{a}</p></details>))}</>}
      {tab === 'quiz' && <Quiz key={id} lesson={l} store={store} upd={upd} />}
      {tab === 'videos' && <Videos tracks={l.vtracks || []} title="Watch and practise along" />}
    </div>
  )
}

function Day({ n }) {
  const d = DAYS.find((x) => x.day === n)
  if (!d) return <p>Day not found.</p>
  const l = lessonForDay(n)
  return (
    <div>
      <p className="muted">Phase {d.phase}: {d.phaseTitle} · {d.sub}</p>
      <h1>Day {d.day}: {d.topic}</h1>
      {l
        ? <div className="notice">Full lesson for this day: <a href={'#/lesson/' + l.id}><b>{l.title}</b></a></div>
        : <div className="notice err">The full written lesson for this day is not written yet. Use the roadmap guide and videos below. It is on the to-do list for the next batch.</div>}
      <div className="sh-card"><h3>What to study</h3><p>{d.concepts}</p></div>
      <div className="sh-card"><h3>Hands-on lab</h3><p>{d.lab}</p><p className="muted">Practise only on a practice VM or test VSI, never on production.</p></div>
      <Videos tracks={tracksForDay(d.day, d.phase)} />
      <div className="row">
        {n > 1 && <a className="btn alt" href={'#/day/' + (n - 1)}>← Day {n - 1}</a>}
        {n < 120 && <a className="btn" href={'#/day/' + (n + 1)}>Day {n + 1} →</a>}
      </div>
    </div>
  )
}

function Home() {
  return (
    <div>
      <h1>Server Academy</h1>
      <p>Learn RHEL, security, IBM Cloud VPC, Nginx/SSL/DNS, Docker, Git, CI/CD, Kubernetes and Terraform, from basics to production. Use the ☰ button to hide or show the menu.</p>
      <div className="grid">
        <a className="sh-card tile" href="#/tracker"><b>📅 120-day tracker</b><span>Mark days done, notes, schedule check.</span></a>
        <a className="sh-card tile" href="#/day/1"><b>🗓 Day-by-day guide</b><span>All 120 days with topic, lab and videos.</span></a>
        <a className="sh-card tile" href="#/videos"><b>▶ All videos</b><span>Real YouTube links by subject.</span></a>
        <a className="sh-card tile" href="#/page/career"><b>🎯 MNC career plan</b><span>Skills, gaps, projects, 12-month order.</span></a>
        <a className="sh-card tile" href="#/page/java"><b>☕ Java track</b><span>Core Java to Spring Boot in production.</span></a>
        <a className="sh-card tile" href="#/page/aws"><b>☁ AWS track</b><span>After DevOps: path, free tier, labs.</span></a>
        <a className="sh-card tile" href="#/page/companies"><b>🏢 Companies and salary</b><span>Where to apply, pay, how to crack.</span></a>
        <a className="sh-card tile" href="#/lesson/incident-rca"><b>🚨 Incident and RCA</b><span>Troubleshoot, roll back, write the RCA.</span></a>
        <a className="sh-card tile" href="#/page/interview"><b>🎤 STAR and interviews</b><span>Scripts, resume lines, questions.</span></a>
        <a className="sh-card tile" href="#/page/tools"><b>🧰 Tools and hosting</b><span>What to learn, free places to practise.</span></a>
        <a className="sh-card tile" href="#/lesson/d9"><b>🚨 Am I hacked?</b><span>Detect and respond, then harden.</span></a>
      </div>
      <h2>Full lessons ({LESSONS.length})</h2>
      {TRACK_ORDER.map((t) => (
        <div key={t}>
          <h4>{t}</h4>
          {LESSONS.filter((l) => l.track === t).map((l) => <a key={l.id} className="row-link" href={'#/lesson/' + l.id}>{l.title}<small>{l.time}</small></a>)}
        </div>
      ))}
      <div className="notice">Status: {LESSONS.length} full lessons are ready. The other roadmap days still have the guide, lab and videos, and the written lessons for them are being added batch by batch.</div>
    </div>
  )
}

function Doc({ id }) {
  const p = PAGES[id]
  if (!p) return <p>Page not found. <a href="#/">Home</a></p>
  return (
    <div>
      <h1>{p.title}</h1>
      <Html src={p.md} />
      {p.vtracks.length > 0 && <Videos tracks={p.vtracks} title="Videos for this topic" />}
    </div>
  )
}

function AllVideos() {
  const names = { linux: 'Linux', rhel: 'RHEL and RHCSA', bash: 'Bash scripting', storage: 'Disks and LVM', network: 'Networking and subnetting', ibm: 'IBM Cloud VPC', nginx: 'Nginx and SSL', docker: 'Docker', mysql: 'MySQL and ClickHouse', git: 'Git and GitHub', cicd: 'CI/CD', k8s: 'Kubernetes', terraform: 'Terraform', security: 'Security', java: 'Java', spring: 'Spring Boot', aws: 'AWS', monitoring: 'Prometheus and Grafana', ansible: 'Ansible', jenkins: 'Jenkins', incident: 'Incident response and RCA', star: 'STAR behavioural interviews', interview: 'DevOps interview questions' }
  return <div><h1>Videos by subject</h1>{Object.keys(VIDEOS).map((k) => <Videos key={k} tracks={[k]} title={names[k] || k} />)}</div>
}

function Sidebar({ open, route, close, q, setQ }) {
  const [openPh, setOpenPh] = useState({})
  const ql = q.trim().toLowerCase()
  const phases = [...new Set(DAYS.map((d) => d.phase))]
  const link = (href, text, extra) => <a key={href} href={href} className={'nav' + (route === href.slice(1) ? ' on' : '')} onClick={() => innerWidth < 900 && close()}>{text}{extra}</a>
  return (
    <aside className={'sh-side' + (open ? ' open' : '')}>
      <input className="search" placeholder="Search lessons and days" value={q} onChange={(e) => setQ(e.target.value)} />
      {link('#/', '🏠 Home')}
      {link('#/tracker', '📅 120-day tracker')}
      {link('#/videos', '▶ All videos')}
      <h5>Career and next steps</h5>
      {link('#/page/career', '🎯 MNC DevOps career plan')}
      {link('#/page/java', '☕ Java track')}
      {link('#/page/aws', '☁ AWS track (after DevOps)')}
      {link('#/page/tools', '🧰 DevOps tools and free hosting')}
      {link('#/page/companies', '🏢 Companies, salary, how to crack')}
      {link('#/page/interview', '🎤 STAR answers and interview scripts')}
      {link('#/page/templates', '📝 Runbook, RCA, outage templates')}
      <h5>Full lessons</h5>
      {TRACK_ORDER.map((t) => {
        const ls = LESSONS.filter((l) => l.track === t && (!ql || l.title.toLowerCase().includes(ql)))
        if (!ls.length) return null
        return <div key={t}><div className="grp">{t}</div>{ls.map((l) => link('#/lesson/' + l.id, l.title))}</div>
      })}
      <h5>Day-by-day (120 days)</h5>
      {phases.map((p) => {
        const ds = DAYS.filter((d) => d.phase === p && (!ql || (d.topic + ' day ' + d.day).toLowerCase().includes(ql)))
        if (!ds.length) return null
        const isOpen = ql || openPh[p]
        return (
          <div key={p}>
            <button className="grp btnlike" onClick={() => setOpenPh({ ...openPh, [p]: !openPh[p] })}>{isOpen ? '▾' : '▸'} {p}. {ds[0].phaseTitle}</button>
            {isOpen && ds.map((d) => link('#/day/' + d.day, 'Day ' + d.day + ': ' + d.topic.slice(0, 40)))}
          </div>
        )
      })}
    </aside>
  )
}

export default function Shell() {
  const route = useRoute()
  const [store, upd] = useStore()
  const [open, setOpen] = useState(() => { try { const v = localStorage.getItem('sidebarOpen'); return v === null ? innerWidth >= 900 : v === '1' } catch { return true } })
  const [q, setQ] = useState('')
  const toggle = () => setOpen((o) => { try { localStorage.setItem('sidebarOpen', o ? '0' : '1') } catch {} return !o })
  const parts = route.split('/').filter(Boolean)
  let page
  if (parts[0] === 'tracker') page = <App />
  else if (parts[0] === 'lesson') page = <Lesson id={parts[1]} store={store} upd={upd} />
  else if (parts[0] === 'day') page = <Day n={Number(parts[1]) || 1} />
  else if (parts[0] === 'videos') page = <AllVideos />
  else if (parts[0] === 'page') page = <Doc id={parts[1]} />
  else page = <Home />
  return (
    <div className={'sh' + (open ? ' sidebar-open' : '')}>
      <div className="sh-top">
        <button className="burger" aria-label="Toggle menu" aria-expanded={open} onClick={toggle}>☰</button>
        <a href="#/" className="brand">Server Academy</a>
        <span className="grow" />
        <a className="btn alt" href="#/tracker">Tracker</a>
      </div>
      <Sidebar open={open} route={route} close={() => setOpen(false)} q={q} setQ={setQ} />
      {open && <div className="scrim" onClick={() => innerWidth < 900 && setOpen(false)} />}
      <main className="sh-main">{page}</main>
    </div>
  )
}
