// @vitest-environment jsdom

import Button from '#components/general/Button.svelte'
import { cleanup, render, waitFor } from '@testing-library/svelte/svelte5'
import { userEvent } from '@testing-library/user-event'
import { createRawSnippet } from 'svelte'
import { vi, test, it, expect, afterEach, describe } from 'vitest'
import { fakePromiseResolve } from '#lib/helpers/testing.ts'

const buttonTitle = 'fun button'

/**
 * An `onclick` whose delay is long enough that it cannot resolve before the
 * assertions run.
 */
const neverWithinTheTest = () => fakePromiseResolve(10_000)

afterEach(() => {
  vi.useRealTimers()
  vi.resetAllMocks()
  cleanup()
})

test('mounts', () => {
  const { component } = render(Button)
  expect(component).toBeTruthy()
})

describe('initial state', () => {
  it('should not be disabled if not clicked', () => {
    const { getByTitle } = newButton(buttonTitle, neverWithinTheTest)
    const component = getByTitle(buttonTitle)

    expect(component).toBeTruthy()
    expect(component.title).toBe(buttonTitle)
    expect(component).not.toBeDisabled()
  })
})

describe('disabled functionality', () => {
  it('should be disabled if clicked', async () => {
    const user = userEvent.setup()
    const { getByTitle } = newButton(buttonTitle, neverWithinTheTest)
    const component = getByTitle(buttonTitle)

    await user.click(component)

    expect(component).toBeDisabled()
  })

  it('should keep its label in the layout', async () => {
    const user = userEvent.setup()
    const { getByTitle, getByText } = newButton(buttonTitle, neverWithinTheTest)

    await user.click(getByTitle(buttonTitle))

    expect(getByText('Click me')).toBeInTheDocument()
  })
})

test('not disabled after clicked and promise resolution', async () => {
  // Holds the onclick promise open and settles it by hand instead of faking
  // `setTimeout`. Under jsdom 31, faking `setTimeout` also freezes
  // `requestAnimationFrame`, so Svelte's async-mode `tick()`, which testing-library
  // awaits after every user-event call, never resolves and the test hangs.
  const { promise, resolve } = Promise.withResolvers<undefined>()
  const user = userEvent.setup()

  const { getByTitle } = newButton(buttonTitle, () => promise)
  const component = getByTitle('fun button')

  expect(component).toBeTruthy()
  expect(component.title).toBe(buttonTitle)
  expect(component).not.toBeDisabled()

  await user.click(component)

  expect(component).toBeDisabled()

  resolve(undefined)

  await waitFor(() => {
    expect(component).not.toBeDisabled()
  })
})

function newButton(title: string, onclick: () => Promise<void>) {
  return render(Button, {
    children: createRawSnippet(() => {
      return {
        render: () => `<span>Click me</span>`,
      }
    }),
    onclick,
    type: 'button',
    title,
  })
}
