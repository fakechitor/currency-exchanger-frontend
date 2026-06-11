import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginPage } from './LoginPage.jsx'

vi.mock('../../api/client.js', () => ({ login: vi.fn() }))

import { login } from '../../api/client.js'

describe('LoginPage', () => {
  const onLogin = vi.fn()

  beforeEach(() => vi.clearAllMocks())

  it('renders login and password fields with submit button', () => {
    render(<LoginPage onLogin={onLogin} />)
    expect(screen.getByLabelText('Логин')).toBeInTheDocument()
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()
  })

  it('calls onLogin with user data on successful submit', async () => {
    login.mockResolvedValue({ token: 'tok', role: 'ADMIN', name: 'Администратор' })

    render(<LoginPage onLogin={onLogin} />)
    await userEvent.type(screen.getByLabelText('Логин'), 'admin')
    await userEvent.type(screen.getByLabelText('Пароль'), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({ login: 'Администратор', role: 'ADMIN', name: 'Администратор' })
    })
  })

  it('shows error message on failed login', async () => {
    login.mockRejectedValue(new Error('401'))

    render(<LoginPage onLogin={onLogin} />)
    await userEvent.type(screen.getByLabelText('Логин'), 'admin')
    await userEvent.type(screen.getByLabelText('Пароль'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    await waitFor(() => {
      expect(screen.getByText('Неверный логин или пароль')).toBeInTheDocument()
    })
    expect(onLogin).not.toHaveBeenCalled()
  })

  it('does not call API when fields are empty', async () => {
    render(<LoginPage onLogin={onLogin} />)
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(login).not.toHaveBeenCalled()
  })

  it('does not submit when only login is filled', async () => {
    render(<LoginPage onLogin={onLogin} />)
    await userEvent.type(screen.getByLabelText('Логин'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(login).not.toHaveBeenCalled()
  })

  it('shows loading state and disables button during request', async () => {
    login.mockReturnValue(new Promise(() => {}))

    render(<LoginPage onLogin={onLogin} />)
    await userEvent.type(screen.getByLabelText('Логин'), 'admin')
    await userEvent.type(screen.getByLabelText('Пароль'), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(screen.getByRole('button', { name: 'Вход...' })).toBeDisabled()
    expect(screen.getByLabelText('Логин')).toBeDisabled()
    expect(screen.getByLabelText('Пароль')).toBeDisabled()
  })

  it('trims whitespace from login before submitting', async () => {
    login.mockResolvedValue({ token: 'tok', role: 'ADMIN', name: 'Admin' })

    render(<LoginPage onLogin={onLogin} />)
    await userEvent.type(screen.getByLabelText('Логин'), '  admin  ')
    await userEvent.type(screen.getByLabelText('Пароль'), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('admin', 'admin123')
    })
  })
})
