import { useOptimistic, useTransition } from 'react'

import { deleteTodo, updateTodo } from '~/services/todo'
import type { PersistedTodo, Todo } from '~/services/todo'

type TodoListProps = {
  todos: Array<PersistedTodo>
  /** Called after a todo is updated or deleted, to reload the list. */
  onChange: () => Promise<void>
}

export function TodoList({ todos, onChange }: TodoListProps) {
  if (todos.length === 0) return <p>No todos yet</p>

  return (
    <ul aria-label="Todos">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onChange={onChange} />
      ))}
    </ul>
  )
}

type TodoItemProps = {
  todo: PersistedTodo
  onChange: () => Promise<void>
}

function TodoItem({ todo, onChange }: TodoItemProps) {
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useOptimistic(todo.status)

  function handleStatusChange(nextStatus: Todo['status']) {
    startTransition(async () => {
      setStatus(nextStatus)
      await updateTodo({ data: { id: todo.id, status: nextStatus } })
      await onChange()
    })
  }

  function handleDelete() {
    startTransition(async () => {
      await deleteTodo({ data: { id: todo.id } })
      await onChange()
    })
  }

  return (
    <li>
      <span>{todo.title}</span>
      <select
        aria-label={`Status of ${todo.title}`}
        value={status}
        disabled={isPending}
        onChange={(event) =>
          handleStatusChange(event.target.value as Todo['status'])
        }
      >
        <option value="ready">Ready</option>
        <option value="progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <button
        type="button"
        aria-label={`Delete ${todo.title}`}
        disabled={isPending}
        onClick={handleDelete}
      >
        Delete
      </button>
    </li>
  )
}
