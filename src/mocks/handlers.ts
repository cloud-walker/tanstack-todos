import { http, HttpResponse } from 'msw/http'

import { createTodo } from '~/services/todo'
import type { PersistedTodo } from '~/services/todo'

export const persistedTodo: PersistedTodo = {
  id: '3f0c8a52-6d1e-4b7a-9c35-2e8f1a7b4d60',
  title: 'Buy groceries',
  description: '',
  status: 'ready',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

// Canned responses only: validation and persistence belong to the server tests.
// The client of a server function reads a JSON body as `{ result }` on success
// and `{ error }` on failure. Override per test with `network.use(...)`.
export const handlers = [
  http.post(createTodo.url, () =>
    HttpResponse.json({ result: persistedTodo }),
  ),
]
