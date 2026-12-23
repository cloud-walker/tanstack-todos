import { createFileRoute, useRouter } from '@tanstack/react-router'

import { AddTodo } from '~/features/add-todo'
import { TodoList } from '~/features/todo-list'
import { listTodos } from '~/services/todo'

export const Route = createFileRoute('/')({
  loader: () => listTodos(),
  component: RouteComponent,
})

function RouteComponent() {
  const todos = Route.useLoaderData()
  const router = useRouter()
  const reload = () => router.invalidate()

  return (
    <>
      <AddTodo onCreated={reload} />
      <TodoList todos={todos} onChange={reload} />
    </>
  )
}
