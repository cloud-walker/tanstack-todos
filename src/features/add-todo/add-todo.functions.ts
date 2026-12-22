import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { AddTodoSchema } from './add-todo.schema'

export const addTodo = createServerFn({ method: 'POST' })
  .validator(
    z
      .instanceof(FormData)
      .transform((fd) => Object.fromEntries(fd))
      .pipe(AddTodoSchema),
  )
  .handler((args) => {
    return args.data
  })
