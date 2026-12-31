// Abgleich der Charakterliste mit dem Gist-Backup.
// Löschvermerke ({ id: Zeitpunkt }) gehen mit ins Backup. Ohne sie sähe ein gelöschter
// Charakter für den Abgleich wie ein neuer aus und käme sofort zurück.

const deletedKey = profile => (profile === 'gm' ? 'pf1_deleted_gm' : 'pf1_deleted')

export function loadDeleted(profile) {
  try { return JSON.parse(localStorage.getItem(deletedKey(profile))) ?? {} } catch { return {} }
}

export function saveDeleted(profile, deleted) {
  localStorage.setItem(deletedKey(profile), JSON.stringify(deleted))
}

/** Beide Vermerklisten zusammenführen, je Charakter zählt der spätere Zeitpunkt. */
export function mergeDeleted(a, b) {
  const out = { ...(a ?? {}) }
  for (const [id, at] of Object.entries(b ?? {})) out[id] = Math.max(out[id] ?? 0, Number(at) || 0)
  return out
}

/** Gelöscht, außer der Charakter wurde nach dem Löschen noch bearbeitet (dann bleibt er). */
export function isDeleted(entry, deleted) {
  return Boolean(deleted?.[entry.id]) && (entry.updated ?? 0) <= deleted[entry.id]
}

/**
 * Listen je Charakter zusammenführen, der neuere Stand gewinnt (bei Gleichstand lokal).
 * fromRemote: IDs, deren Daten aus dem Backup kommen; removed: lokal zu entfernende IDs.
 */
export function mergeIndexes(localIndex, remoteIndex, deleted) {
  const local  = Object.fromEntries((localIndex ?? []).map(e => [e.id, e]))
  const remote = Object.fromEntries((remoteIndex ?? []).map(e => [e.id, e]))
  const index = [], fromRemote = [], removed = []
  for (const id of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const l = local[id], r = remote[id]
    const useRemote = Boolean(r) && (!l || (r.updated ?? 0) > (l.updated ?? 0))
    const entry = useRemote ? r : l
    if (isDeleted(entry, deleted)) { if (l) removed.push(id); continue }
    index.push(entry)
    if (useRemote) fromRemote.push(id)
  }
  return { index, fromRemote, removed }
}
