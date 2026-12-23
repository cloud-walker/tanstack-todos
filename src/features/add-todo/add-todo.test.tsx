import { HttpResponse, http } from 'msw/http'
import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'

import { persistedTodo } from '~/mocks/handlers'
import { test } from '~/mocks/test'
import { createTodo } from '~/services/todo'
import { AddTodo } from './add-todo'

test('works properly', async ({ network }) => {
  // Hold the response, so that the pending state lasts until it is checked.
  let respond = () => {}
  const canRespond = new Promise<void>((resolve) => {
    respond = resolve
  })
  network.use(
    http.post(createTodo.url, async () => {
      await canRespond
      return HttpResponse.json({ result: persistedTodo })
    }),
  )
  await render(<AddTodo />)

  const todoInput = page.getByRole('textbox', { name: 'Todo text' })
  const submitBtn = page.getByRole('button', { name: 'Create todo' })

  await expect.element(todoInput).toBeEnabled()
  await expect.element(submitBtn).toBeEnabled()

  await todoInput.fill('Fare la spesa')
  await submitBtn.click()

  // The button is disabled while the server function call is pending.
  await expect.element(submitBtn).toBeDisabled()
  respond()
  await expect.element(submitBtn).toBeEnabled()
})
