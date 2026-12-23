import { HttpResponse, http } from 'msw/http'
import { expect, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'

import { persistedTodos } from '~/mocks/handlers'
import { test } from '~/mocks/test'
import { deleteTodo, updateTodo } from '~/services/todo'
import { TodoList } from './todo-list'

const [todo] = persistedTodos

test('shows every todo with its status', async () => {
  await render(<TodoList todos={persistedTodos} onChange={vi.fn()} />)

  await expect
    .element(page.getByRole('listitem'))
    .toHaveLength(persistedTodos.length)
  for (const { title, status } of persistedTodos) {
    await expect
      .element(page.getByRole('combobox', { name: `Status of ${title}` }))
      .toHaveValue(status)
  }
})

test('shows a message when there are no todos', async () => {
  await render(<TodoList todos={[]} onChange={vi.fn()} />)

  await expect.element(page.getByText('No todos yet')).toBeVisible()
})

test('updates the status of a todo', async ({ network }) => {
  const onRequest = vi.fn()
  network.use(
    http.post(updateTodo.url, async ({ request }) => {
      onRequest(await request.text())
      return HttpResponse.json({ result: { ...todo, status: 'done' } })
    }),
  )
  const onChange = vi.fn(async () => {})
  await render(<TodoList todos={persistedTodos} onChange={onChange} />)

  await page
    .getByRole('combobox', { name: `Status of ${todo.title}` })
    .selectOptions('done')

  await vi.waitFor(() => expect(onChange).toHaveBeenCalledOnce())
  expect(onRequest).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining(todo.id),
  )
  expect(onRequest).toHaveBeenCalledWith(expect.stringContaining('done'))
})

test('deletes a todo', async ({ network }) => {
  const onRequest = vi.fn()
  network.use(
    http.post(deleteTodo.url, async ({ request }) => {
      onRequest(await request.text())
      return HttpResponse.json({ result: todo })
    }),
  )
  const onChange = vi.fn(async () => {})
  await render(<TodoList todos={persistedTodos} onChange={onChange} />)

  await page.getByRole('button', { name: `Delete ${todo.title}` }).click()

  await vi.waitFor(() => expect(onChange).toHaveBeenCalledOnce())
  expect(onRequest).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining(todo.id),
  )
})
