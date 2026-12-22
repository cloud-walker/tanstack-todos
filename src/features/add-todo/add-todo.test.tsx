import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'

import { test } from '~/mocks/test'
import { AddTodo } from './add-todo'

test('works properly', async () => {
  await render(<AddTodo />)

  const todoInput = page.getByRole('textbox', { name: 'Todo text' })
  const submitBtn = page.getByRole('button', { name: 'Create todo' })

  await expect.element(todoInput).toBeEnabled()
  await expect.element(submitBtn).toBeEnabled()

  await todoInput.fill('Fare la spesa')
  await submitBtn.click()

  // The button is disabled while the server function call is pending.
  await expect.element(submitBtn).toBeDisabled()
  await expect.element(submitBtn).toBeEnabled()
})
