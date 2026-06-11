import { useState } from 'react'
import { login } from '../../api/client.js'

export function LoginPage({ onLogin }) {
  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!loginValue.trim() || !password.trim()) return

    setLoading(true)
    setError('')

    try {
      const data = await login(loginValue.trim(), password)
      onLogin({ login: data.name, role: data.role, name: data.name })
    } catch {
      setError('Неверный логин или пароль')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <section className="login-card">
        <h1>Вход в систему</h1>
        <p>Введите логин и пароль для входа в систему.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login">Логин</label>
            <input
              id="login"
              type="text"
              value={loginValue}
              onChange={(event) => setLoginValue(event.target.value)}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
            />
          </div>

          {error && <p className="status status--danger">{error}</p>}

          <button type="submit" className="button button--primary" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </section>
    </div>
  )
}
