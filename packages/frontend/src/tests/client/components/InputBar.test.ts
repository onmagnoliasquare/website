import { cleanup, render, waitFor } from '@testing-library/svelte/svelte5'
import { vi, test, it, expect, afterEach, describe } from 'vitest'
import { userEvent } from '@testing-library/user-event'
import InputBar from '#components/general/input/InputBar.svelte'

afterEach(() => {
  vi.useRealTimers()
  vi.resetAllMocks()
  cleanup()
})

test('mounts', () => {
  const { component } = newInputBar()
  expect(component).toBeTruthy()
})

describe('initial state', () => {
  it('should not be disabled', () => {
    const { getByTitle } = newInputBar()
    const component = getByTitle('Input A')
    expect(component).not.toBeDisabled()
  })

  it('has a placeholder value', () => {
    const { queryByPlaceholderText } = newInputBar()
    const component = queryByPlaceholderText('')

    // A blank placeholder text should not exist.
    expect(component).not.toBeTruthy()
  })

  it('should be able to type', async () => {
    const user = userEvent.setup()
    const { getByPlaceholderText } = newInputBar()
    const component = getByPlaceholderText('Search...')

    await user.type(component, 'Bruh please work')
    expect(component).toHaveValue('Bruh please work')
  })
})

describe('behavior and functionality', () => {
  it('should sanitize input', async () => {
    let val = ''
    const user = userEvent.setup()
    const { getByPlaceholderText } = newInputBar(v => {
      val = v
      return Promise.resolve()
    })
    const component = getByPlaceholderText('Search...')

    await user.type(component, ' sanitize me  ')
    await user.type(component, '{Enter}')

    expect(val).toBe('sanitize me')
  })

  it('should show a value passed in after it mounts', async () => {
    const { getByPlaceholderText, rerender } = newInputBar(undefined, 'first query')
    const component = getByPlaceholderText('Search...')
    expect(component).toHaveValue('first query')

    // e.g. the page's search bar when another search bar navigates to a new query.
    await rerender({ value: 'second query' })

    expect(component).toHaveValue('second query')
  })

  // These two hold the action's promise open and settle it by hand instead of faking
  // `setTimeout`. Under jsdom 31, faking `setTimeout` also freezes `requestAnimationFrame`,
  // so Svelte's async-mode `tick()`, which testing-library awaits after every user-event
  // call, never resolves and the test hangs.
  it('should be disabled when awaiting', async () => {
    const { promise, resolve } = Promise.withResolvers<undefined>()
    const user = userEvent.setup()
    const { getByPlaceholderText } = newInputBar(() => promise)
    const component = getByPlaceholderText('Search...')

    expect(component).toBeTruthy()
    expect(component).not.toBeDisabled()

    await user.type(component, 'nonsense')
    await user.type(component, '{Enter}')

    expect(component).toBeDisabled()

    resolve(undefined)
  })

  it('should be be enabled when awaiting is done', async () => {
    const { promise, resolve } = Promise.withResolvers<undefined>()
    const user = userEvent.setup()
    const { getByPlaceholderText } = newInputBar(() => promise)
    const component = getByPlaceholderText('Search...')

    expect(component).toBeTruthy()
    expect(component).not.toBeDisabled()

    await user.type(component, 'nonsense')
    await user.type(component, '{Enter}')

    expect(component).toBeDisabled()

    resolve(undefined)

    await waitFor(() => {
      expect(component).not.toBeDisabled()
    })
  })
})

function newInputBar(action?: (v: string) => Promise<void>, value?: string) {
  return render(InputBar, {
    id: 'input',
    value,
    name: 'Input A',
    title: 'Input A',
    placeholder: 'Search...',
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    action: action ?? (_ => Promise.resolve()),
    sanitize: value => (value as string).trim(),
  })
}
