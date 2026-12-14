import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginForm } from './login/LoginForm'
import RegisterPage from './register/page'

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      signUp: mocks.signUp,
      signInWithOAuth: vi.fn(),
    },
  }),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
  useSearchParams: () => new URLSearchParams(),
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.signInWithPassword.mockResolvedValue({ error: null })
  mocks.signUp.mockResolvedValue({ error: null })
})

afterEach(cleanup)

describe('login flow', () => {
  it('signs in and navigates to the dashboard', async () => {
    render(<LoginForm />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'user@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' },
    })
    const form = screen.getByRole('button', { name: 'ログイン' }).closest('form')
    if (!form) throw new Error('Login form was not rendered')
    fireEvent.submit(form)

    await waitFor(() => {
      expect(mocks.signInWithPassword).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123',
      })
      expect(mocks.push).toHaveBeenCalledWith('/dashboard')
    })
    expect(mocks.refresh).toHaveBeenCalled()
  })

  it('shows an error when credentials are rejected', async () => {
    mocks.signInWithPassword.mockResolvedValueOnce({ error: new Error('Invalid credentials') })
    render(<LoginForm />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'user@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' },
    })
    const form = screen.getByRole('button', { name: 'ログイン' }).closest('form')
    if (!form) throw new Error('Login form was not rendered')
    fireEvent.submit(form)

    expect(await screen.findByText('メールアドレスまたはパスワードが正しくありません')).toBeTruthy()
    expect(mocks.push).not.toHaveBeenCalled()
  })
})

describe('registration flow', () => {
  it('sends an email confirmation request and shows the confirmation state', async () => {
    render(<RegisterPage />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'new-user@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' },
    })
    const form = screen.getByRole('button', { name: 'メールで登録' }).closest('form')
    if (!form) throw new Error('Registration form was not rendered')
    fireEvent.submit(form)

    await waitFor(() => {
      expect(mocks.signUp).toHaveBeenCalledWith({
        email: 'new-user@example.com',
        password: 'password123',
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      })
    })
    expect(await screen.findByText('確認メールを送信しました')).toBeTruthy()
  })

  it('shows the Supabase error when registration fails', async () => {
    mocks.signUp.mockResolvedValueOnce({ error: new Error('User already registered') })
    render(<RegisterPage />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'new-user@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' },
    })
    const form = screen.getByRole('button', { name: 'メールで登録' }).closest('form')
    if (!form) throw new Error('Registration form was not rendered')
    fireEvent.submit(form)

    expect(await screen.findByText('User already registered')).toBeTruthy()
  })
})
