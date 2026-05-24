import fanar from './index'

// Expose as global for <script> tag usage
;(globalThis as Record<string, unknown>).fanar = fanar
