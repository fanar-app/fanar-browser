let baseUrl = 'http://localhost:23517'

function randomId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function captureOrigin(): { file: string; line: number; function: string | null } | null {
  try {
    const lines = new Error().stack?.split('\n') ?? []
    for (let i = 4; i < lines.length; i++) {
      const m = lines[i].trim().match(/at (?:(.+) \()?(.+):(\d+):\d+\)?/)
      if (m) return { file: m[2], line: +m[3], function: m[1] ?? null }
    }
  } catch { /* ignore */ }
  return null
}

type Origin = { file: string; line: number; function: string | null } | null

interface RawPayload {
  id: string
  requestId: null
  type: string
  label: string
  color: string
  content: string
  origin: Origin
  timestamp: string
}

function buildPayload(type: string, content: unknown, origin: Origin = captureOrigin()): RawPayload {
  let serialized: string
  try { serialized = JSON.stringify(content) } catch { serialized = '"[unserializable]"' }
  return {
    id: randomId(),
    requestId: null,
    type,
    label: '',
    color: '',
    content: serialized,
    origin,
    timestamp: new Date().toISOString(),
  }
}

function send(payload: RawPayload): void {
  fetch(`${baseUrl}/api/payloads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {})
}

class FanarBuilder {
  private payload: RawPayload

  constructor(payload: RawPayload) {
    this.payload = payload
    Promise.resolve().then(() => send(this.payload))
  }

  label(l: string): this { this.payload.label = l; return this }
  color(c: string): this { this.payload.color = c; return this }
}

function fanar(value: unknown): FanarBuilder {
  if (value instanceof Error) {
    return new FanarBuilder(buildPayload('exception', {
      name: value.name,
      message: value.message,
      stack: value.stack,
    }, null))
  }
  if (typeof value === 'object' && value !== null) {
    return new FanarBuilder(buildPayload('object', value))
  }
  return new FanarBuilder(buildPayload('log', value))
}

fanar.time = (label: string): { stop: () => void } => {
  const start = Date.now()
  return {
    stop() {
      const p = buildPayload('measure', { duration: Date.now() - start }, null)
      p.label = label
      send(p)
    },
  }
}

fanar.query = (sql: string, opts: { bindings?: unknown; duration?: number } = {}): void => {
  send(buildPayload('query', { sql, bindings: opts.bindings ?? null, duration: opts.duration ?? 0 }, null))
}

fanar.clear = (): Promise<void> =>
  fetch(`${baseUrl}/api/payloads`, { method: 'DELETE' }).then(() => {}).catch(() => {})

fanar.configure = (opts: { host?: string; port?: number }): void => {
  const url = new URL(baseUrl)
  if (opts.host !== undefined) url.hostname = opts.host
  if (opts.port !== undefined) url.port = String(opts.port)
  baseUrl = url.origin
}

export { fanar }
export default fanar
