import { useActionState } from 'react'

import { addTodo } from './add-todo.functions'
import { AddTodoSchema } from './add-todo.schema'

export function AddTodo() {
  const [state, action, isPending] = useActionState<AddTodoSchema, FormData>(
    (_, fd) => {
      return addTodo({ data: fd })
    },
    {
      todo: '',
    },
  )
  return (
    <form action={action}>
      <input type="text" name="todo" aria-label="Todo text" />
      <button type="submit" disabled={isPending}>
        Create todo
      </button>
    </form>
  )
}
