import { http, HttpResponse } from 'msw/http'

import { createTodo, deleteTodo, listTodos, updateTodo } from '~/services/todo'
import type { PersistedTodo } from '~/services/todo'

export const persistedTodo: PersistedTodo = {
  id: '3f0c8a52-6d1e-4b7a-9c35-2e8f1a7b4d60',
  title: 'Buy groceries',
  description: '',
  status: 'ready',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

export const persistedTodos: [PersistedTodo, ...Array<PersistedTodo>] = [
  persistedTodo,
  {
    id: '8b1d5e94-2c7f-4a36-b0e8-51c9d3f7a208',
    title: 'Write the report',
    description: '',
    status: 'progress',
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-03T00:00:00.000Z',
  },
  {
    id: 'c64a9f10-7e3b-4d82-8a5d-09b2e6f1c374',
    title: 'Call the dentist',
    description: '',
    status: 'done',
    createdAt: '2026-01-03T00:00:00.000Z',
    updatedAt: '2026-01-04T00:00:00.000Z',
  },
]

// Canned responses only: validation and persistence belong to the server tests.
// The client of a server function reads a JSON body as `{ result }` on success
// and `{ error }` on failure. Override per test with `network.use(...)`.
export const handlers = [
  http.get(listTodos.url, () => HttpResponse.json({ result: persistedTodos })),
  http.post(createTodo.url, () =>
    HttpResponse.json({ result: persistedTodo }),
  ),
  http.post(updateTodo.url, () =>
    HttpResponse.json({ result: persistedTodo }),
  ),
  http.post(deleteTodo.url, () =>
    HttpResponse.json({ result: persistedTodo }),
  ),
]
