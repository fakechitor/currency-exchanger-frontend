import { useEffect, useMemo, useState } from 'react'
import { createOperation, downloadReceipt, getClients, getCurrencies } from '../../api/client.js'

const DAILY_LIMIT = 1000

const TYPE_LABEL = { buy: 'Покупка валюты у клиента', sell: 'Продажа валюты клиенту' }

function toClientOption(client) {
  return `${client.id} — ${client.fullName}`
}

function toCurrencyOption(currency) {
  return `${currency.code} — ${currency.name}`
}

export function ConverterCard() {
  const [clients, setClients] = useState([])
  const [currencies, setCurrencies] = useState([])
  const [operationType, setOperationType] = useState('sell')
  const [clientSearch, setClientSearch] = useState('')
  const [currencySearch, setCurrencySearch] = useState('')
  const [amount, setAmount] = useState('500')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completedOperation, setCompletedOperation] = useState(null)

  useEffect(() => {
    getClients().then(setClients).catch(() => {})
    getCurrencies().then((data) => {
      setCurrencies(data)
      if (data.length > 0) setCurrencySearch(toCurrencyOption(data[0]))
    }).catch(() => {})
  }, [])

  const selectedClient = useMemo(() => {
    const query = clientSearch.trim().toLowerCase()
    return (
      clients.find((c) => toClientOption(c).toLowerCase() === query) ||
      clients.find((c) => String(c.id) === query) ||
      clients.find((c) => c.fullName.toLowerCase() === query)
    )
  }, [clientSearch, clients])

  const selectedCurrency = useMemo(() => {
    const query = currencySearch.trim().toLowerCase()
    return (
      currencies.find((c) => toCurrencyOption(c).toLowerCase() === query) ||
      currencies.find((c) => c.code.toLowerCase() === query) ||
      currencies.find((c) => c.name.toLowerCase() === query)
    )
  }, [currencySearch, currencies])

  const rate = useMemo(() => {
    if (!selectedCurrency) return 0
    return Number(operationType === 'buy' ? selectedCurrency.buyRate : selectedCurrency.sellRate)
  }, [operationType, selectedCurrency])

  const parsedAmount = useMemo(() => Number.parseFloat(amount.replace(',', '.')), [amount])

  const totalRub = useMemo(() => {
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) return 0
    return parsedAmount * rate
  }, [parsedAmount, rate])

  const isLimitExceeded = parsedAmount > DAILY_LIMIT
  const isOperationAllowed = Boolean(selectedClient && selectedCurrency && parsedAmount > 0 && !isLimitExceeded)

  const handleExecute = async () => {
    if (!isOperationAllowed) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await createOperation(
        selectedClient.id,
        selectedCurrency.code,
        operationType.toUpperCase(),
        parsedAmount,
      )
      setCompletedOperation(result)
    } catch {
      setSubmitError('Не удалось выполнить операцию')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDownloadReceipt = () => {
    if (completedOperation) downloadReceipt(completedOperation.id)
  }

  const handleCloseModal = () => setCompletedOperation(null)

  return (
    <section id="exchange" className="card card--exchange" aria-label="Форма операции обмена">
      <div className="section-header">
        <h2>Операция обмена валюты</h2>
        <p>Ввод данных клиента, автоматический расчет суммы и формирование чека.</p>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="operationType">Тип операции</label>
          <select id="operationType" value={operationType} onChange={(e) => setOperationType(e.target.value)}>
            <option value="sell">Продажа валюты</option>
            <option value="buy">Покупка валюты</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="clientSearch">Клиент</label>
          <div className="search-input-wrap">
            <input
              id="clientSearch"
              type="text"
              list="clientOptions"
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
              placeholder="Введите ID или ФИО"
            />
            {clientSearch && (
              <button type="button" className="clear-search" onClick={() => setClientSearch('')} aria-label="Очистить">×</button>
            )}
          </div>
          <datalist id="clientOptions">
            {clients.map((c) => <option key={c.id} value={toClientOption(c)} />)}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="currencySearch">Валюта</label>
          <div className="search-input-wrap">
            <input
              id="currencySearch"
              type="text"
              list="currencyOptions"
              value={currencySearch}
              onChange={(e) => setCurrencySearch(e.target.value)}
              placeholder="Введите код или название"
            />
            {currencySearch && (
              <button type="button" className="clear-search" onClick={() => setCurrencySearch('')} aria-label="Очистить">×</button>
            )}
          </div>
          <datalist id="currencyOptions">
            {currencies.map((c) => <option key={c.code} value={toCurrencyOption(c)} />)}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="amount">Сумма в валюте</label>
          <input
            id="amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Например: 500"
          />
        </div>
      </div>

      <div className="result-panel">
        <p className="result-panel__line">{TYPE_LABEL[operationType]}</p>
        <p className="result-panel__line">Клиент: <strong>{selectedClient?.fullName ?? 'Не найден'}</strong></p>
        <p className="result-panel__line">Курс: <strong>{rate.toFixed(2)} ₽</strong> за 1 {selectedCurrency?.code ?? '—'}</p>
        <p className="result-panel__line">Итого по операции: <strong>{totalRub.toLocaleString('ru-RU')} ₽</strong></p>
        <p className="result-panel__line">Лимит: не более {DAILY_LIMIT} единиц в день на клиента</p>
        {isLimitExceeded && <p className="status status--danger">Лимит превышен. Операция должна быть отклонена системой.</p>}
        {!isLimitExceeded && parsedAmount > 0 && <p className="status status--ok">Ограничение соблюдено. Можно сформировать чек и сохранить операцию.</p>}
        {submitError && <p className="status status--danger">{submitError}</p>}
      </div>

      <div className="exchange-actions">
        <button type="button" className="button button--primary" disabled={!isOperationAllowed || submitting} onClick={handleExecute}>
          {submitting ? 'Выполнение...' : 'Выполнить операцию'}
        </button>
      </div>

      {completedOperation && (
        <div className="modal-backdrop" onClick={handleCloseModal}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Результат операции" onClick={(e) => e.stopPropagation()}>
            <h3>Операция выполнена</h3>
            <div className="client-details">
              <p><strong>ID операции:</strong> {completedOperation.id}</p>
              <p><strong>Тип:</strong> {TYPE_LABEL[operationType]}</p>
              <p><strong>Клиент:</strong> {completedOperation.clientName}</p>
              <p><strong>Валюта:</strong> {completedOperation.currencyCode}</p>
              <p><strong>Сумма:</strong> {Number(completedOperation.amount).toLocaleString('ru-RU')}</p>
              <p><strong>Курс:</strong> {Number(completedOperation.rate).toFixed(2)} ₽</p>
              <p><strong>Итог операции:</strong> {Number(completedOperation.totalRub).toLocaleString('ru-RU')} ₽</p>
            </div>
            <div className="modal-actions">
              <button type="button" className="button button--primary" onClick={handleDownloadReceipt}>Скачать чек</button>
              <button type="button" className="button button--ghost" onClick={handleCloseModal}>Закрыть</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
