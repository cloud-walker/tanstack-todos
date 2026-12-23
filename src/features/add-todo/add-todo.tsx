import { useActionState } from 'react'

import { createTodo, Todo } from '~/services/todo'

type AddTodoProps = {
  /** Called after the todo is created, to reload the list. */
  onCreated?: () => Promise<void>
}

export function AddTodo({ onCreated }: AddTodoProps) {
  const [, action, isPending] = useActionState<Todo, FormData>(
    async (_, fd) => {
      const todo = await createTodo({ data: fd })
      await onCreated?.()
      return todo
    },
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
