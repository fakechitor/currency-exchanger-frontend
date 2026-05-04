import { useState } from 'react'

export function LoginPage({ onLogin }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('operator')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!login.trim() || !password.trim()) return

    onLogin({
      login: login.trim(),
      role,
    })
  }

  return (
    <div className="login-page">
      <section className="login-card">
        <h1>Вход в систему</h1>
        <p>Выберите роль и выполните вход для открытия рабочей главной страницы.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login">Логин</label>
            <input id="login" type="text" value={login} onChange={(event) => setLogin(event.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="password">Пароль</label>
            <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="role">Роль</label>
            <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="operator">Оператор</option>
              <option value="admin">Администратор</option>
            </select>
          </div>

          <button type="submit" className="button button--primary">
            Войти
          </button>
        </form>
      </section>
    </div>
  )
}
