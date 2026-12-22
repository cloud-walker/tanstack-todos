import { http, HttpResponse } from 'msw/http'

import { addTodo } from '~/features/add-todo/add-todo.functions'
import { AddTodoSchema } from '~/features/add-todo/add-todo.schema'

type AddTodoResult = Awaited<ReturnType<typeof addTodo>>

// The client of a server function reads a JSON body as `{ result }` on success
// and `{ error }` on failure (the call rejects with the value of `error`).
export const handlers = [
  // Mirrors the real `addTodo` handler: validates the form data with the same
  // schema and returns the parsed todo.
  http.post(addTodo.url, async ({ request }) => {
    const formData = await request.formData()
    const parsed = AddTodoSchema.safeParse(Object.fromEntries(formData))

    if (!parsed.success) {
      return HttpResponse.json(
        { error: { name: parsed.error.name, message: parsed.error.message, issues: parsed.error.issues } },
        { status: 400 },
      )
    }

    return HttpResponse.json({ result: parsed.data satisfies AddTodoResult })
  }),
]
