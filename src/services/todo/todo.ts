import { appendFile, writeFile } from 'node:fs/promises'

import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { keys } from 'remeda'
import { z } from 'zod'

const FILE = 'todos.jsonl'

const PersistedEntity = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const Todo = z.object({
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
    await appendFile(FILE, `${JSON.stringify(todo)}\n`)
    return todo
  })
