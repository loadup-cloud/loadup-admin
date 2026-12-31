export function fileDate(value?: string | null) {
  return value?.replace('T', ' ').slice(0, 19) || '—'
}
