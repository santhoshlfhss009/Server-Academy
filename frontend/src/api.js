const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const getKey = () => localStorage.getItem('editKey') || ''
export const setKey = (k) => (k ? localStorage.setItem('editKey', k) : localStorage.removeItem('editKey'))

async function req(path, opts = {}) {
  const key = getKey()
  const res = await fetch(BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(key ? { 'X-Edit-Key': key } : {}), ...opts.headers },
  })
  if (!res.ok) throw Object.assign(new Error('HTTP ' + res.status), { status: res.status })
  return res
}

export const fetchProgress = async () => (await req('/api/progress')).json()

export const saveDay = async (day, body) =>
  (await req('/api/progress/' + day, { method: 'PUT', body: JSON.stringify(body) })).json()

export async function exportXlsx() {
  const blob = await (await req('/api/export.xlsx')).blob()
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'roadmap-progress.xlsx'
  a.click()
  URL.revokeObjectURL(a.href)
}
