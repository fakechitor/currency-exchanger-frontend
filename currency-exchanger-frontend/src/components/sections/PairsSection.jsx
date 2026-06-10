import { useMemo, useState } from 'react'
import { clients as initialClients, operationRows } from '../../data/mockData.js'

const searchOptions = [
  { value: 'id', label: 'По ID' },
  { value: 'fullName', label: 'По ФИО' },
  { value: 'passport', label: 'По паспорту' },
  { value: 'phone', label: 'По номеру' },
]

const initialFormState = {
  id: '',
  fullName: '',
  passport: '',
  phone: '',
}

export function PairsSection() {
  const [clients, setClients] = useState(initialClients)
  const [searchBy, setSearchBy] = useState('fullName')
  const [searchValue, setSearchValue] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [operationTypeFilter, setOperationTypeFilter] = useState('all')
  const [currencyFilter, setCurrencyFilter] = useState('all')
  const [form, setForm] = useState(initialFormState)

  const filteredClients = useMemo(() => {
    const query = searchValue.trim().toLowerCase()
    if (!query) return clients

    return clients.filter((client) => String(client[searchBy] ?? '').toLowerCase().includes(query))
  }, [clients, searchBy, searchValue])

  const clientOperations = useMemo(() => {
    if (!selectedClient) return []
    return operationRows.filter((row) => row.clientId === selectedClient.id)
  }, [selectedClient])

  const operationTypeOptions = useMemo(
    () => [...new Set(clientOperations.map((row) => row.type))],
    [clientOperations],
  )

  const currencyOptions = useMemo(
    () => [...new Set(clientOperations.map((row) => row.currency))],
    [clientOperations],
  )

  const filteredOperations = useMemo(
    () =>
      clientOperations.filter((row) => {
        const passType = operationTypeFilter === 'all' || row.type === operationTypeFilter
        const passCurrency = currencyFilter === 'all' || row.currency === currencyFilter
        return passType && passCurrency
      }),
    [clientOperations, operationTypeFilter, currencyFilter],
  )

  const handleChangeForm = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleAddClient = (event) => {
    event.preventDefault()

    const normalizedClient = {
      id: form.id.trim(),
      fullName: form.fullName.trim(),
      passport: form.passport.trim(),
      phone: form.phone.trim(),
    }

    if (!normalizedClient.id || !normalizedClient.fullName || !normalizedClient.passport || !normalizedClient.phone) {
      return
    }

    if (clients.some((client) => client.id.toLowerCase() === normalizedClient.id.toLowerCase())) {
      return
    }

    setClients((prev) => [normalizedClient, ...prev])
    setForm(initialFormState)
    setIsCreateModalOpen(false)
  }

  const openClientDetails = (client) => {
    setSelectedClient(client)
    setOperationTypeFilter('all')
    setCurrencyFilter('all')
  }

  const closeClientDetails = () => {
    setSelectedClient(null)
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
          onChange={(event) => setSearchBy(event.target.value)}
          aria-label="Выбор поля поиска"
        >
          {searchOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <input
          className="clients-toolbar__search"
          type="text"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Введите значение для поиска"
          aria-label="Поиск клиента"
        />

        <button type="button" className="button button--primary" onClick={() => setIsCreateModalOpen(true)}>
          Добавить клиента
        </button>
      </div>

      <article className="subcard">
        <ul className="client-list">
          {filteredClients.map((client) => (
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
          {filteredClients.length === 0 && (
            <li className="client-list__empty">По текущему запросу клиенты не найдены.</li>
          )}
        </ul>
      </article>

      {isCreateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateModalOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Добавление клиента"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Новый клиент</h3>
            <form className="modal-form" onSubmit={handleAddClient}>
              <div className="field">
                <label htmlFor="new-client-id">ID клиента</label>
                <input id="new-client-id" value={form.id} onChange={handleChangeForm('id')} placeholder="Например: CL-4" />
              </div>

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

              <div className="modal-actions">
                <button type="submit" className="button button--primary">
                  Создать
                </button>
                <button type="button" className="button button--ghost" onClick={() => setIsCreateModalOpen(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedClient && (
        <div className="modal-backdrop" onClick={closeClientDetails}>
          <div
            className="modal modal--wide"
            role="dialog"
            aria-modal="true"
            aria-label="Информация о клиенте"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Информация о клиенте</h3>
            <div className="client-details">
              <p>
                <strong>ФИО:</strong> {selectedClient.fullName}
              </p>
              <p>
                <strong>ID:</strong> {selectedClient.id}
              </p>
              <p>
                <strong>Паспорт:</strong> {selectedClient.passport}
              </p>
              <p>
                <strong>Номер:</strong> {selectedClient.phone}
              </p>
            </div>

            <div className="client-operations-controls">
              <div className="field">
                <label htmlFor="operationTypeFilter">Тип операции</label>
                <select
                  id="operationTypeFilter"
                  value={operationTypeFilter}
                  onChange={(event) => setOperationTypeFilter(event.target.value)}
                >
                  <option value="all">Все типы</option>
                  {operationTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="currencyFilter">Валюта</label>
                <select id="currencyFilter" value={currencyFilter} onChange={(event) => setCurrencyFilter(event.target.value)}>
                  <option value="all">Все валюты</option>
                  {currencyOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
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
                    <th>Чек</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOperations.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.type}</td>
                      <td>{row.currency}</td>
                      <td>{row.amount}</td>
                      <td>{row.rate.toFixed(2)}</td>
                      <td>{row.totalRub.toLocaleString('ru-RU')}</td>
                      <td>{row.dateTime}</td>
                      <td>{row.receipt}</td>
                    </tr>
                  ))}
                  {filteredOperations.length === 0 && (
                    <tr>
                      <td colSpan={8}>Операции по выбранным фильтрам отсутствуют.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="modal-actions">
              <button type="button" className="button button--ghost" onClick={closeClientDetails}>
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
