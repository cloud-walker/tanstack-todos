# TanStack Start server functions, mocked with MSW

A small todo app that shows how to test a component that calls a [TanStack Start](https://tanstack.com/start) server function in [Vitest Browser Mode](https://vitest.dev/guide/browser/), with [Mock Service Worker](https://mswjs.io) answering the call.

## The problem

In a Vitest run, Start compiles a server function to an HTTP request, as it does in the app, but starts no server. Nothing answers the request.

## The pattern

A server function exposes its URL, so an MSW handler can match it:

```ts
http.post(createTodo.url, () => HttpResponse.json({ result: persistedTodo }))
```

- The component, the compiled client function and the request are the real ones. Only the response is mocked.
- The same MSW setup can mock third-party APIs.
- Handlers return canned data. They do not repeat the server's validation or persistence.

| File | Purpose |
| --- | --- |
| [`src/services/todo/todo.ts`](src/services/todo/todo.ts) | The server functions: list, create, update and delete |
| [`src/mocks/handlers.ts`](src/mocks/handlers.ts) | The MSW handlers, one per server function |
| [`src/mocks/test.ts`](src/mocks/test.ts) | A Vitest `test` that enables MSW and fails on unhandled requests |
| [`src/features/add-todo/add-todo.test.tsx`](src/features/add-todo/add-todo.test.tsx), [`src/features/todo-list/todo-list.test.tsx`](src/features/todo-list/todo-list.test.tsx) | The component tests |
| [`src/routes/-index.test.tsx`](src/routes/-index.test.tsx) | The page test: route loader, and list reload after a change |

## Run it

```sh
pnpm install
pnpm exec playwright install chromium
pnpm test
```

Tests run headless. To watch them in a browser window, run `pnpm test --browser.headless=false`.

## Limits

- The `{ result }` / `{ error }` response body is what Start's client accepts in the version used here. It is not a documented contract and may change.
- These tests do not run the server functions. Their validation and persistence need server tests, which this example does not have yet.
