import { appendFile, readFile, rename, writeFile } from 'node:fs/promises'

import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { keys } from 'remeda'
import { z } from 'zod'

const FILE = 'todos.jsonl'

const PersistedEntity = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

const Todo = z.object({
  title: z.string().min(1).max(100),
  description: z.string(),
  status: z.enum(['ready', 'progress', 'done']),
})
export type Todo = z.output<typeof Todo>

const PersistedTodo = z.object({
  ...PersistedEntity.shape,
  ...Todo.shape,
})
export type PersistedTodo = z.output<typeof PersistedTodo>

const TodoId = PersistedTodo.pick({ id: true })

const readTodos = createServerOnlyFn(async (): Promise<Array<PersistedTodo>> => {
  const content = await readFile(FILE, 'utf8').catch((error) => {
    // The file does not exist until the first todo is created.
    if (error.code === 'ENOENT') return ''
    throw error
  })
  return content
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => PersistedTodo.parse(JSON.parse(line)))
})

const writeTodos = createServerOnlyFn(async (todos: Array<PersistedTodo>) => {
  // Write aside and rename, so that readers never see a half-written file.
  const tmp = `${FILE}.tmp`
  await writeFile(tmp, todos.map((todo) => `${JSON.stringify(todo)}\n`).join(''))
  await rename(tmp, FILE)
})

let lastWrite: Promise<unknown> = Promise.resolve()

// Runs writes one at a time: a concurrent read-modify-write would lose changes.
const enqueueWrite = createServerOnlyFn(
  <T>(write: () => Promise<T>): Promise<T> => {
    const result = lastWrite.then(write)
    lastWrite = result.catch(() => {})
    return result
  },
)

export const listTodos = createServerFn({ method: 'GET' }).handler(() =>
  readTodos(),
)

export const createTodo = createServerFn({ method: 'POST' })
  .validator(
    z
      .instanceof(FormData)
      .transform((fd) => Object.fromEntries(fd))
      .pipe(Todo),
  )
  .handler(async (args) => {
    const now = new Date().toISOString()
    const todo: PersistedTodo = {
      ...args.data,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await enqueueWrite(() => appendFile(FILE, `${JSON.stringify(todo)}\n`))
    return todo
  })

export const updateTodo = createServerFn({ method: 'POST' })
  .validator(z.object({ ...TodoId.shape, ...Todo.partial().shape }))
  .handler(({ data }) =>
    enqueueWrite(async () => {
      const todos = await readTodos()
      const current = todos.find((todo) => todo.id === data.id)
      if (!current) throw new Error(`Todo not found: ${data.id}`)

      const updated = PersistedTodo.parse({
        ...current,
        ...data,
        updatedAt: new Date().toISOString(),
      })
      await writeTodos(
        todos.map((todo) => (todo === current ? updated : todo)),
      )
      return updated
    }),
  )

export const deleteTodo = createServerFn({ method: 'POST' })
  .validator(TodoId)
  .handler(({ data }) =>
    enqueueWrite(async () => {
      const todos = await readTodos()
      const deleted = todos.find((todo) => todo.id === data.id)
      if (!deleted) throw new Error(`Todo not found: ${data.id}`)

      await writeTodos(todos.filter((todo) => todo !== deleted))
      return deleted
    }),
  )
