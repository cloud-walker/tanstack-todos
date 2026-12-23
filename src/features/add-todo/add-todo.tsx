import { useActionState } from 'react'

import { createTodo, Todo } from '~/services/todo'

export function AddTodo() {
  const [, action, isPending] = useActionState<Todo, FormData>(
    (_, fd) => createTodo({ data: fd }),
    {
      title: '',
      description: '',
      status: 'ready',
    },
  )
  return (
    <form action={action}>
      <input type="hidden" name="description" value="" readOnly />
      <input type="hidden" name="status" value="ready" readOnly />
      <input type="text" name="title" aria-label="Todo text" />
      <button type="submit" disabled={isPending}>
        Create todo
      </button>
    </form>
  )
}
