import { createFileRoute } from '@tanstack/react-router'

import { AddTodo } from '../features/add-todo'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <AddTodo />
}
