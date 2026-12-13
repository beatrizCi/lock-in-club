// The only place that knows which backend is in use. To switch to Go, write
// httpClient (fetch + CSRF header) and export it here.
import { mockClient } from './mock/client'
import type { ApiClient } from './types'

export const api: ApiClient = mockClient
export { DEMO_MEMBERS, DEMO_PASSWORD } from './mock/seed'
export * from './types'
