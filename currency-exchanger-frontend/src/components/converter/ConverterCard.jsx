import { useEffect, useMemo, useState } from 'react'
import { clients } from '../../data/mockData.js'
import { getCurrencies } from '../../api/client.js'

const DAILY_LIMIT = 1000

function toClientOption(client) {
  return `${client.id} — ${client.fullName}`
}

function toCurrencyOption(currency) {
  return `${currency.code} — ${currency.name}`
}

export function ConverterCard() {
  const [currencies, setCurrencies] = useState([])
  const [operationType, setOperationType] = useState('sell')
  const [clientSearch, setClientSearch] = useState(toClientOption(clients[0]))
  const [currencySearch, setCurrencySearch] = useState('')
  const [amount, setAmount] = useState('500')
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false)

  useEffect(() => {
    getCurrencies().then((data) => {
      setCurrencies(data)
      if (data.length > 0) setCurrencySearch(toCurrencyOption(data[0]))
    }).catch(() => {})
  }, [])

  const selectedClient = useMemo(() => {
    const query = clientSearch.trim().toLowerCase()
    return (
      clients.find((client) => toClientOption(client).toLowerCase() === query) ||
      clients.find((client) => client.id.toLowerCase() === query) ||
      clients.find((client) => client.fullName.toLowerCase() === query)
    )
  }, [clientSearch])

  const selectedCurrency = useMemo(() => {
    const query = currencySearch.trim().toLowerCase()
    return (
      currencies.find((currency) => toCurrencyOption(currency).toLowerCase() === query) ||
      currencies.find((currency) => currency.code.toLowerCase() === query) ||
      currencies.find((currency) => currency.name.toLowerCase() === query)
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
  const operationLabel = operationType === 'buy' ? 'Покупка валюты у клиента' : 'Продажа валюты клиенту'
  const selectedCurrencyCode = selectedCurrency?.code ?? '—'

  const handleDownloadReceipt = () => {
    const receiptText = [
      'Чек операции обмена валюты',
      `Тип: ${operationLabel}`,
      `Клиент: ${selectedClient?.fullName ?? 'Не найден'}`,
      `Валюта: ${selectedCurrencyCode}`,
      `Сумма: ${parsedAmount || 0}`,
      `Курс: ${rate.toFixed(2)} ₽`,
      `Итого: ${totalRub.toLocaleString('ru-RU')} ₽`,
      `Дата: ${new Date().toLocaleString('ru-RU')}`,
    ].join('\n')

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `receipt-${Date.now()}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section id="exchange" className="card card--exchange" aria-label="Форма операции обмена">
      <div className="section-header">
        <h2>Операция обмена валюты</h2>
        <p>Ввод данных клиента, автоматический расчет суммы и формирование чека.</p>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="operationType">Тип операции</label>
          <select id="operationType" value={operationType} onChange={(event) => setOperationType(event.target.value)}>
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
              onChange={(event) => setClientSearch(event.target.value)}
              placeholder="Введите ID или ФИО"
            />
            {clientSearch && (
              <button type="button" className="clear-search" onClick={() => setClientSearch('')} aria-label="Очистить поле клиента">
                ×
              </button>
            )}
          </div>
          <datalist id="clientOptions">
            {clients.map((client) => (
              <option key={client.id} value={toClientOption(client)} />
            ))}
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
              onChange={(event) => setCurrencySearch(event.target.value)}
              placeholder="Введите код или название валюты"
            />
            {currencySearch && (
              <button type="button" className="clear-search" onClick={() => setCurrencySearch('')} aria-label="Очистить поле валюты">
                ×
              </button>
            )}
          </div>
          <datalist id="currencyOptions">
            {currencies.map((currency) => (
              <option key={currency.code} value={toCurrencyOption(currency)} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="amount">Сумма в валюте</label>
          <input
            id="amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Например: 500"
          />
        </div>
      </div>

      <div className="result-panel">
        <p className="result-panel__line">{operationLabel}</p>
        <p className="result-panel__line">
          Клиент: <strong>{selectedClient?.fullName ?? 'Не найден'}</strong>
        </p>
        <p className="result-panel__line">
          Курс: <strong>{rate.toFixed(2)} ₽</strong> за 1 {selectedCurrencyCode}
        </p>
        <p className="result-panel__line">
          Итого по операции: <strong>{totalRub.toLocaleString('ru-RU')} ₽</strong>
        </p>
        <p className="result-panel__line">Лимит: не более {DAILY_LIMIT} единиц в день на клиента</p>
        {isLimitExceeded && (
          <p className="status status--danger">Лимит превышен. Операция должна быть отклонена системой.</p>
        )}
        {!isLimitExceeded && parsedAmount > 0 && (
          <p className="status status--ok">Ограничение соблюдено. Можно сформировать чек и сохранить операцию.</p>
        )}
      </div>

      <div className="exchange-actions">
        <button type="button" className="button button--primary" disabled={!isOperationAllowed} onClick={() => setIsReceiptModalOpen(true)}>
          Выполнить операцию
        </button>
      </div>

      {isReceiptModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsReceiptModalOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Результат операции" onClick={(event) => event.stopPropagation()}>
            <h3>Операция выполнена</h3>
            <div className="client-details">
              <p><strong>Тип операции:</strong> {operationLabel}</p>
              <p><strong>Клиент:</strong> {selectedClient?.fullName ?? 'Не найден'}</p>
              <p><strong>Валюта:</strong> {selectedCurrencyCode}</p>
              <p><strong>Сумма:</strong> {parsedAmount || 0}</p>
              <p><strong>Курс:</strong> {rate.toFixed(2)} ₽</p>
              <p><strong>Итог операции:</strong> {totalRub.toLocaleString('ru-RU')} ₽</p>
            </div>
            <div className="modal-actions">
              <button type="button" className="button button--primary" onClick={handleDownloadReceipt}>
                Скачать чек
              </button>
              <button type="button" className="button button--ghost" onClick={() => setIsReceiptModalOpen(false)}>
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
