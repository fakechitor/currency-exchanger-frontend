import { useEffect, useMemo, useState } from 'react'
import { createCurrency, deleteCurrency, getCurrencies, getRateHistory, updateRates } from '../../api/client.js'

const initialOperators = [
  {
    id: 'OP-1',
    name: 'Ирина Демидова',
    login: 'idemidova',
    email: 'idemidova@exchange.local',
    password: 'Adm!2026#Secure',
    role: 'Администратор',
  },
  {
    id: 'OP-2',
    name: 'Михаил Серов',
    login: 'mserov',
    email: 'mserov@exchange.local',
    password: 'Oper@2026#Pass',
    role: 'Оператор',
  },
]

function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ru-RU')
}

export function AdminPanel({ activeTab = 'currencies' }) {
  const [currencies, setCurrencies] = useState([])
  const [loadingCurrencies, setLoadingCurrencies] = useState(false)
  const [currencyError, setCurrencyError] = useState('')

  const [operators, setOperators] = useState(initialOperators)
  const [currencyDraft, setCurrencyDraft] = useState({ code: '', name: '' })
  const [operatorDraft, setOperatorDraft] = useState({ name: '', login: '', email: '', password: '', role: 'Оператор' })
  const [rateEditCurrency, setRateEditCurrency] = useState(null)
  const [rateEditDraft, setRateEditDraft] = useState({ buyRate: '', sellRate: '' })
  const [apiStatus, setApiStatus] = useState('')
  const [rateSaving, setRateSaving] = useState(false)
  const [operatorSearchBy, setOperatorSearchBy] = useState('name')
  const [operatorSearchValue, setOperatorSearchValue] = useState('')
  const [isOperatorModalOpen, setIsOperatorModalOpen] = useState(false)
  const [visiblePasswords, setVisiblePasswords] = useState({})

  useEffect(() => {
    if (activeTab === 'currencies' || activeTab === 'rates') {
      loadCurrencies()
    }
  }, [activeTab])

  async function loadCurrencies() {
    setLoadingCurrencies(true)
    setCurrencyError('')
    try {
      const data = await getCurrencies()
      setCurrencies(data)
    } catch {
      setCurrencyError('Не удалось загрузить валюты')
    } finally {
      setLoadingCurrencies(false)
    }
  }

  const currenciesSorted = useMemo(
    () => [...currencies].sort((a, b) => a.code.localeCompare(b.code)),
    [currencies],
  )

  const handleAddCurrency = async (event) => {
    event.preventDefault()
    const code = currencyDraft.code.trim().toUpperCase()
    const name = currencyDraft.name.trim()
    if (!code || !name) return

    try {
      const created = await createCurrency(code, name)
      setCurrencies((prev) => [...prev, created])
      setCurrencyDraft({ code: '', name: '' })
    } catch {
      setCurrencyError('Не удалось добавить валюту')
    }
  }

  const handleDeleteCurrency = async (code) => {
    try {
      await deleteCurrency(code)
      setCurrencies((prev) => prev.filter((c) => c.code !== code))
    } catch {
      setCurrencyError('Не удалось удалить валюту')
    }
  }

  const filteredOperators = useMemo(() => {
    const query = operatorSearchValue.trim().toLowerCase()
    if (!query) return operators
    return operators.filter((operator) => String(operator[operatorSearchBy] ?? '').toLowerCase().includes(query))
  }, [operatorSearchBy, operatorSearchValue, operators])

  const handleAddOperator = (event) => {
    event.preventDefault()
    const normalized = {
      id: `OP-${operators.length + 1}`,
      name: operatorDraft.name.trim(),
      login: operatorDraft.login.trim(),
      email: operatorDraft.email.trim(),
      password: operatorDraft.password,
      role: operatorDraft.role,
    }
    if (!normalized.name || !normalized.login || !normalized.email || !normalized.password) return
    if (operators.some((o) => o.login === normalized.login)) return
    setOperators((prev) => [normalized, ...prev])
    setOperatorDraft({ name: '', login: '', email: '', password: '', role: 'Оператор' })
    setIsOperatorModalOpen(false)
  }

  const handleRoleChange = (id, role) => {
    setOperators((prev) => prev.map((o) => (o.id === id ? { ...o, role } : o)))
  }

  const handleDeleteOperator = (id) => {
    setOperators((prev) => prev.filter((o) => o.id !== id))
  }

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const openRateEditor = (currency) => {
    setRateEditCurrency(currency)
    setRateEditDraft({ buyRate: String(currency.buyRate), sellRate: String(currency.sellRate) })
    setApiStatus('')
  }

  const closeRateEditor = () => {
    setRateEditCurrency(null)
    setApiStatus('')
  }

  const saveRateEditor = async () => {
    if (!rateEditCurrency) return
    const buyRate = Number.parseFloat(rateEditDraft.buyRate)
    const sellRate = Number.parseFloat(rateEditDraft.sellRate)
    if (!Number.isFinite(buyRate) || !Number.isFinite(sellRate)) return

    setRateSaving(true)
    try {
      const updated = await updateRates(rateEditCurrency.code, buyRate, sellRate)
      setCurrencies((prev) => prev.map((c) => (c.code === updated.code ? updated : c)))
      closeRateEditor()
    } catch {
      setApiStatus('Не удалось сохранить курс.')
    } finally {
      setRateSaving(false)
    }
  }

  const loadRatesFromApi = async () => {
    if (!rateEditCurrency) return
    setApiStatus('Загрузка значений...')
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD')
      if (!response.ok) throw new Error()
      const data = await response.json()
      const rub = data?.rates?.RUB
      const current = data?.rates?.[rateEditCurrency.code]
      if (!rub || !current) throw new Error()
      const midRate = rateEditCurrency.code === 'USD' ? rub : rub / current
      setRateEditDraft({
        buyRate: (midRate * 0.995).toFixed(2),
        sellRate: (midRate * 1.005).toFixed(2),
      })
      setApiStatus('Значения получены из API. Проверьте и сохраните.')
    } catch {
      setApiStatus('Не удалось получить курс с API.')
    }
  }

  return (
    <section className="card admin-panel">
      <div className="section-header">
        <h2>Админ панель</h2>
        <p>Управление валютами, курсами и учетными записями операторов.</p>
      </div>

      {currencyError && <p className="status status--danger">{currencyError}</p>}

      {activeTab === 'currencies' && (
        <div className="admin-content">
          <form className="admin-inline-form" onSubmit={handleAddCurrency}>
            <input
              type="text"
              placeholder="Код валюты (USD)"
              value={currencyDraft.code}
              onChange={(event) => setCurrencyDraft((prev) => ({ ...prev, code: event.target.value }))}
            />
            <input
              type="text"
              placeholder="Название валюты"
              value={currencyDraft.name}
              onChange={(event) => setCurrencyDraft((prev) => ({ ...prev, name: event.target.value }))}
            />
            <button type="submit" className="button button--primary">Добавить валюту</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Код</th>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {loadingCurrencies ? (
                  <tr><td colSpan={3}>Загрузка...</td></tr>
                ) : (
                  currenciesSorted.map((currency) => (
                    <tr key={currency.code}>
                      <td>{currency.code}</td>
                      <td>{currency.name}</td>
                      <td>
                        <button type="button" className="button button--ghost" onClick={() => handleDeleteCurrency(currency.code)}>
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'rates' && (
        <div className="admin-content">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Валюта</th>
                  <th>Покупка</th>
                  <th>Продажа</th>
                  <th>Обновлено</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {loadingCurrencies ? (
                  <tr><td colSpan={5}>Загрузка...</td></tr>
                ) : (
                  currenciesSorted.map((currency) => (
                    <tr key={currency.code}>
                      <td>{currency.code} — {currency.name}</td>
                      <td>{Number(currency.buyRate).toFixed(2)}</td>
                      <td>{Number(currency.sellRate).toFixed(2)}</td>
                      <td>{formatDateTime(currency.updatedAt)}</td>
                      <td>
                        <button type="button" className="button button--primary" onClick={() => openRateEditor(currency)}>
                          Изменить
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'operators' && (
        <div className="admin-content">
          <div className="admin-operators-toolbar">
            <select value={operatorSearchBy} onChange={(event) => setOperatorSearchBy(event.target.value)}>
              <option value="name">По ФИО</option>
              <option value="id">По ID</option>
              <option value="login">По логину</option>
              <option value="email">По почте</option>
            </select>
            <input
              type="text"
              value={operatorSearchValue}
              onChange={(event) => setOperatorSearchValue(event.target.value)}
              placeholder="Введите значение для поиска"
            />
            <button type="button" className="button button--primary" onClick={() => setIsOperatorModalOpen(true)}>
              Добавить оператора
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>ФИО</th>
                  <th>Логин</th>
                  <th>Почта</th>
                  <th>Пароль</th>
                  <th>Роль</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredOperators.map((operator) => (
                  <tr key={operator.id}>
                    <td>{operator.id}</td>
                    <td>{operator.name}</td>
                    <td>{operator.login}</td>
                    <td>{operator.email}</td>
                    <td>
                      <div className="password-cell">
                        <span>{visiblePasswords[operator.id] ? operator.password : '************'}</span>
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => togglePasswordVisibility(operator.id)}
                          aria-label={visiblePasswords[operator.id] ? 'Скрыть пароль' : 'Показать пароль'}
                        >
                          {visiblePasswords[operator.id] ? '🙈' : '👁'}
                        </button>
                      </div>
                    </td>
                    <td>
                      <select value={operator.role} onChange={(event) => handleRoleChange(operator.id, event.target.value)}>
                        <option value="Администратор">Администратор</option>
                        <option value="Оператор">Оператор</option>
                      </select>
                    </td>
                    <td>
                      <button type="button" className="button button--ghost" onClick={() => handleDeleteOperator(operator.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredOperators.length === 0 && (
                  <tr><td colSpan={7}>Операторы по текущему запросу не найдены.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {rateEditCurrency && (
        <div className="modal-backdrop" onClick={closeRateEditor}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Изменение курса" onClick={(event) => event.stopPropagation()}>
            <h3>Изменение курса: {rateEditCurrency.code}</h3>
            <div className="modal-form">
              <div className="field">
                <label htmlFor="edit-buy-rate">Покупка</label>
                <input
                  id="edit-buy-rate"
                  type="number"
                  step="0.01"
                  value={rateEditDraft.buyRate}
                  onChange={(event) => setRateEditDraft((prev) => ({ ...prev, buyRate: event.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="edit-sell-rate">Продажа</label>
                <input
                  id="edit-sell-rate"
                  type="number"
                  step="0.01"
                  value={rateEditDraft.sellRate}
                  onChange={(event) => setRateEditDraft((prev) => ({ ...prev, sellRate: event.target.value }))}
                />
              </div>
              {apiStatus && <p className="admin-note">{apiStatus}</p>}
              <div className="modal-actions">
                <button type="button" className="button button--ghost" onClick={loadRatesFromApi}>
                  Подгрузить с API
                </button>
                <button type="button" className="button button--primary" disabled={rateSaving} onClick={saveRateEditor}>
                  {rateSaving ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button type="button" className="button button--ghost" onClick={closeRateEditor}>
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isOperatorModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsOperatorModalOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Добавление оператора" onClick={(event) => event.stopPropagation()}>
            <h3>Новый оператор</h3>
            <form className="modal-form" onSubmit={handleAddOperator}>
              <div className="field">
                <label htmlFor="new-operator-name">ФИО</label>
                <input id="new-operator-name" value={operatorDraft.name} onChange={(event) => setOperatorDraft((prev) => ({ ...prev, name: event.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="new-operator-login">Логин</label>
                <input id="new-operator-login" value={operatorDraft.login} onChange={(event) => setOperatorDraft((prev) => ({ ...prev, login: event.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="new-operator-email">Email</label>
                <input id="new-operator-email" type="email" value={operatorDraft.email} onChange={(event) => setOperatorDraft((prev) => ({ ...prev, email: event.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="new-operator-password">Пароль</label>
                <input id="new-operator-password" type="text" value={operatorDraft.password} onChange={(event) => setOperatorDraft((prev) => ({ ...prev, password: event.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="new-operator-role">Роль</label>
                <select id="new-operator-role" value={operatorDraft.role} onChange={(event) => setOperatorDraft((prev) => ({ ...prev, role: event.target.value }))}>
                  <option value="Администратор">Администратор</option>
                  <option value="Оператор">Оператор</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="button button--primary">Добавить</button>
                <button type="button" className="button button--ghost" onClick={() => setIsOperatorModalOpen(false)}>Закрыть</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
