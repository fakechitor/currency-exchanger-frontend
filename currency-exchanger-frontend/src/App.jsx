import { useState } from 'react'
import './App.css'
import { clearToken, getToken } from './api/client.js'
import { Header } from './components/layout/Header.jsx'
import { ConverterCard } from './components/converter/ConverterCard.jsx'
import { MarketSection } from './components/sections/MarketSection.jsx'
import { PairsSection } from './components/sections/PairsSection.jsx'
import { ReportsSection } from './components/sections/ReportsSection.jsx'
import { AdminPanel } from './components/admin/AdminPanel.jsx'
import { LoginPage } from './components/auth/LoginPage.jsx'

const operatorNavItems = [
  { id: 'exchange', label: 'Операция' },
  { id: 'rates', label: 'Курсы' },
  { id: 'clients', label: 'Клиенты' },
  { id: 'reports', label: 'Отчёты' },
]

const adminNavItems = [
  { id: 'currencies', label: 'Валюты' },
  { id: 'rates', label: 'Курсы' },
  { id: 'operators', label: 'Операторы' },
]

function App() {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem('exchange_session')
      if (raw && getToken()) return JSON.parse(raw)
    } catch {}
    return null
  })
  const [activeOperatorSection, setActiveOperatorSection] = useState('exchange')
  const [activeAdminSection, setActiveAdminSection] = useState('currencies')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [settings, setSettings] = useState({
    language: 'ru',
    notifications: true,
    autoReceiptDownload: false,
  })

  const operatorSectionById = {
    exchange: <ConverterCard />,
    rates: <MarketSection />,
    clients: <PairsSection />,
    reports: <ReportsSection />,
  }

  const handleLogin = (payload) => {
    localStorage.setItem('exchange_session', JSON.stringify(payload))
    setSession(payload)
    setActiveOperatorSection('exchange')
    setActiveAdminSection('currencies')
    setIsSettingsOpen(false)
  }

  const handleProfileAction = (action) => {
    if (action === 'settings') {
      setIsSettingsOpen(true)
      return
    }

    if (action === 'logout') {
      clearToken()
      localStorage.removeItem('exchange_session')
      setSession(null)
      setIsSettingsOpen(false)
    }
  }

  if (!session) {
    return <LoginPage onLogin={handleLogin} />
  }

  const isAdmin = session.role === 'ADMIN'

  return (
    <div className="page">
      {isAdmin ? (
        <Header
          activeSection={activeAdminSection}
          onSelectSection={setActiveAdminSection}
          onProfileAction={handleProfileAction}
          userLabel="Администратор"
          navItems={adminNavItems}
          profileItems={[
            { id: 'settings', label: 'Настройки' },
            { id: 'logout', label: 'Выход' },
          ]}
        />
      ) : (
        <Header
          activeSection={activeOperatorSection}
          onSelectSection={setActiveOperatorSection}
          onProfileAction={handleProfileAction}
          userLabel={session.name}
          navItems={operatorNavItems}
          profileItems={[
            { id: 'settings', label: 'Настройки' },
            { id: 'logout', label: 'Выход' },
          ]}
        />
      )}

      <main className="content">
        <div className="section-stage">
          {isAdmin ? <AdminPanel activeTab={activeAdminSection} /> : operatorSectionById[activeOperatorSection]}
        </div>
      </main>

      <footer className="footer">
        <p>© 2026 Обменный пункт.</p>
      </footer>

      {isSettingsOpen && (
        <div className="modal-backdrop" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Настройки" onClick={(event) => event.stopPropagation()}>
            <h3>Настройки</h3>
            <form className="modal-form">
              <div className="field">
                <label htmlFor="settings-language">Язык интерфейса</label>
                <select
                  id="settings-language"
                  value={settings.language}
                  onChange={(event) => setSettings((prev) => ({ ...prev, language: event.target.value }))}
                >
                  <option value="ru">Русский</option>
                  <option value="en">English</option>
                </select>
              </div>

              <label className="settings-check">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(event) => setSettings((prev) => ({ ...prev, notifications: event.target.checked }))}
                />
                Уведомлять о новых операциях
              </label>

              <label className="settings-check">
                <input
                  type="checkbox"
                  checked={settings.autoReceiptDownload}
                  onChange={(event) => setSettings((prev) => ({ ...prev, autoReceiptDownload: event.target.checked }))}
                />
                Автоматически скачивать чек после операции
              </label>

              <div className="modal-actions">
                <button type="button" className="button button--primary" onClick={() => setIsSettingsOpen(false)}>
                  Сохранить
                </button>
                <button type="button" className="button button--ghost" onClick={() => setIsSettingsOpen(false)}>
                  Закрыть
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
