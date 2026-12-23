import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import type { AsyncRouteComponent } from '@tanstack/react-router'
import { HttpResponse, http } from 'msw/http'
import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'

import { persistedTodo, persistedTodos } from '~/mocks/handlers'
import { test } from '~/mocks/test'
import { listTodos } from '~/services/todo'
import { Route } from './index'

// Start splits the component into its own chunk. Load it before MSW is enabled,
// which would block the import as an unhandled request.
await (Route.options.component as AsyncRouteComponent<{}>).preload?.()

// The app's root route renders the whole document, so the page gets a bare one.
function renderPage() {
  const rootRoute = createRootRoute()
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    loader: Route.options.loader as () => ReturnType<typeof listTodos>,
    component: Route.options.component,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute]),
    history: createMemoryHistory(),
  })
  return render(<RouterProvider router={router as never} />)
}

test('loads the todos', async () => {
  await renderPage()

  await expect
    .element(page.getByRole('listitem'))
    .toHaveLength(persistedTodos.length)
})

test('reloads the list after creating a todo', async ({ network }) => {
  let todos = [] as Array<typeof persistedTodo>
  network.use(
    http.get(listTodos.url, () => HttpResponse.json({ result: todos })),
  )
  await renderPage()
  await expect.element(page.getByText('No todos yet')).toBeVisible()

  todos = [persistedTodo]
  await page.getByRole('textbox', { name: 'Todo text' }).fill('Buy groceries')
  await page.getByRole('button', { name: 'Create todo' }).click()

  await expect.element(page.getByText(persistedTodo.title)).toBeVisible()
})
