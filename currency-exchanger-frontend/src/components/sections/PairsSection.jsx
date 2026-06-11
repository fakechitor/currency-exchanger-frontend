import { useEffect, useMemo, useState } from 'react'
import { createClient, getClients, getOperations } from '../../api/client.js'

const TYPE_LABEL = { BUY: 'Покупка валюты', SELL: 'Продажа валюты' }

const searchOptions = [
  { value: 'fullName', label: 'По ФИО' },
  { value: 'passport', label: 'По паспорту' },
  { value: 'phone', label: 'По номеру' },
]

const initialFormState = { fullName: '', passport: '', phone: '' }

function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ru-RU')
}

export function PairsSection() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchBy, setSearchBy] = useState('fullName')
  const [searchValue, setSearchValue] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [selectedClient, setSelectedClient] = useState(null)
  const [clientOperations, setClientOperations] = useState([])
  const [operationsLoading, setOperationsLoading] = useState(false)
  const [operationTypeFilter, setOperationTypeFilter] = useState('all')
  const [currencyFilter, setCurrencyFilter] = useState('all')
  const [form, setForm] = useState(initialFormState)

  useEffect(() => {
    loadClients()
  }, [])

  async function loadClients(by, search) {
    setLoading(true)
    try {
      const data = await getClients(by, search)
      setClients(data)
    } catch {
      setClients([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    loadClients(searchBy, searchValue.trim() || undefined)
  }

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  const operationTypeOptions = useMemo(
    () => [...new Set(clientOperations.map((op) => op.type))],
    [clientOperations],
  )

  const currencyOptions = useMemo(
    () => [...new Set(clientOperations.map((op) => op.currencyCode))],
    [clientOperations],
  )

  const filteredOperations = useMemo(
    () => clientOperations.filter((op) => {
      const passType = operationTypeFilter === 'all' || op.type === operationTypeFilter
      const passCurrency = currencyFilter === 'all' || op.currencyCode === currencyFilter
      return passType && passCurrency
    }),
    [clientOperations, operationTypeFilter, currencyFilter],
  )

  const dailyUsed = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return clientOperations
      .filter((op) => op.dateTime && op.dateTime.startsWith(today))
      .reduce((sum, op) => sum + Number(op.amount), 0)
  }, [clientOperations])

  const handleChangeForm = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleAddClient = async (e) => {
    e.preventDefault()
    setFormError('')
    const { fullName, passport, phone } = form
    if (!fullName.trim() || !passport.trim() || !phone.trim()) return

    try {
      const created = await createClient(fullName.trim(), passport.trim(), phone.trim())
      setClients((prev) => [created, ...prev])
      setForm(initialFormState)
      setIsCreateModalOpen(false)
    } catch {
      setFormError('Клиент с таким паспортом уже существует')
    }
  }

  const openClientDetails = async (client) => {
    setSelectedClient(client)
    setOperationTypeFilter('all')
    setCurrencyFilter('all')
    setOperationsLoading(true)
    try {
      const ops = await getOperations({ clientId: client.id })
      setClientOperations(ops)
    } catch {
      setClientOperations([])
    } finally {
      setOperationsLoading(false)
    }
  }

  const closeClientDetails = () => {
    setSelectedClient(null)
    setClientOperations([])
  }

  return (
    <section id="clients" className="card card--operations">
      <div className="section-header">
        <h2>Реестр клиентов</h2>
        <p>Поиск по клиентам и добавление новых записей в реестр.</p>
      </div>

      <div className="clients-toolbar">
        <select
          className="clients-toolbar__filter"
          value={searchBy}
          onChange={(e) => setSearchBy(e.target.value)}
          aria-label="Выбор поля поиска"
        >
          {searchOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

        <input
          className="clients-toolbar__search"
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Введите значение для поиска"
          aria-label="Поиск клиента"
        />

        <button type="button" className="button button--ghost" onClick={handleSearch}>Найти</button>

        <button type="button" className="button button--primary" onClick={() => setIsCreateModalOpen(true)}>
          Добавить клиента
        </button>
      </div>

      <article className="subcard">
        <ul className="client-list">
          {loading ? (
            <li className="client-list__empty">Загрузка...</li>
          ) : (
            <>
              {clients.map((client) => (
                <li key={client.id} className="client-list__item">
                  <div className="client-list__main">
                    <strong>{client.fullName}</strong>
                    <span>ID: {client.id}</span>
                  </div>
                  <button type="button" className="button button--ghost" onClick={() => openClientDetails(client)}>
                    Подробнее
                  </button>
                </li>
              ))}
              {clients.length === 0 && (
                <li className="client-list__empty">По текущему запросу клиенты не найдены.</li>
              )}
            </>
          )}
        </ul>
      </article>

      {isCreateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateModalOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Добавление клиента" onClick={(e) => e.stopPropagation()}>
            <h3>Новый клиент</h3>
            <form className="modal-form" onSubmit={handleAddClient}>
              <div className="field">
                <label htmlFor="new-client-fullName">ФИО</label>
                <input id="new-client-fullName" value={form.fullName} onChange={handleChangeForm('fullName')} />
              </div>
              <div className="field">
                <label htmlFor="new-client-passport">Паспорт</label>
                <input id="new-client-passport" value={form.passport} onChange={handleChangeForm('passport')} placeholder="0000 000000" />
              </div>
              <div className="field">
                <label htmlFor="new-client-phone">Номер</label>
                <input id="new-client-phone" value={form.phone} onChange={handleChangeForm('phone')} placeholder="+7 900 000-00-00" />
              </div>
              {formError && <p className="status status--danger">{formError}</p>}
              <div className="modal-actions">
                <button type="submit" className="button button--primary">Создать</button>
                <button type="button" className="button button--ghost" onClick={() => setIsCreateModalOpen(false)}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedClient && (
        <div className="modal-backdrop" onClick={closeClientDetails}>
          <div className="modal modal--wide" role="dialog" aria-modal="true" aria-label="Информация о клиенте" onClick={(e) => e.stopPropagation()}>
            <h3>Информация о клиенте</h3>
            <div className="client-details">
              <p><strong>ФИО:</strong> {selectedClient.fullName}</p>
              <p><strong>ID:</strong> {selectedClient.id}</p>
              <p><strong>Паспорт:</strong> {selectedClient.passport}</p>
              <p><strong>Номер:</strong> {selectedClient.phone}</p>
              <p>
                <strong>Дневной лимит:</strong>{' '}
                {operationsLoading ? '...' : (
                  <span style={{ color: dailyUsed >= 1000 ? 'var(--color-danger, #e53e3e)' : 'inherit' }}>
                    {dailyUsed.toLocaleString('ru-RU')} / 1000 единиц
                    {dailyUsed >= 1000 ? ' — лимит исчерпан' : ` (осталось ${(1000 - dailyUsed).toLocaleString('ru-RU')})`}
                  </span>
                )}
              </p>
            </div>

            <div className="client-operations-controls">
              <div className="field">
                <label htmlFor="operationTypeFilter">Тип операции</label>
                <select id="operationTypeFilter" value={operationTypeFilter} onChange={(e) => setOperationTypeFilter(e.target.value)}>
                  <option value="all">Все типы</option>
                  {operationTypeOptions.map((t) => (
                    <option key={t} value={t}>{TYPE_LABEL[t] ?? t}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="currencyFilter">Валюта</label>
                <select id="currencyFilter" value={currencyFilter} onChange={(e) => setCurrencyFilter(e.target.value)}>
                  <option value="all">Все валюты</option>
                  {currencyOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID операции</th>
                    <th>Тип</th>
                    <th>Валюта</th>
                    <th>Сумма</th>
                    <th>Курс</th>
                    <th>Итого, ₽</th>
                    <th>Дата и время</th>
                  </tr>
                </thead>
                <tbody>
                  {operationsLoading ? (
                    <tr><td colSpan={7}>Загрузка...</td></tr>
                  ) : filteredOperations.length === 0 ? (
                    <tr><td colSpan={7}>Операции по выбранным фильтрам отсутствуют.</td></tr>
                  ) : (
                    filteredOperations.map((op) => (
                      <tr key={op.id}>
                        <td>{op.id}</td>
                        <td>{TYPE_LABEL[op.type] ?? op.type}</td>
                        <td>{op.currencyCode}</td>
                        <td>{Number(op.amount).toLocaleString('ru-RU')}</td>
                        <td>{Number(op.rate).toFixed(2)}</td>
                        <td>{Number(op.totalRub).toLocaleString('ru-RU')}</td>
                        <td>{formatDateTime(op.dateTime)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="modal-actions">
              <button type="button" className="button button--ghost" onClick={closeClientDetails}>Закрыть</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
