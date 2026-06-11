import { useEffect, useState } from 'react'
import { getCurrencies, getRateHistory } from '../../api/client.js'

function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ru-RU')
}

export function MarketSection() {
  const [currencies, setCurrencies] = useState([])
  const [rateHistory, setRateHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getCurrencies()
        setCurrencies(data)

        const histories = await Promise.all(data.map((c) => getRateHistory(c.code)))
        const flat = histories
          .flat()
          .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))
        setRateHistory(flat)
      } catch {
        setError('Не удалось загрузить данные')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <section id="rates" className="card card--rates">
      <div className="section-header">
        <h2>Курсы валют и история изменений</h2>
        <p>Поддержка отдельных курсов покупки и продажи с фиксацией даты и времени обновления.</p>
      </div>

      {error && <p className="status status--danger">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Код</th>
              <th>Валюта</th>
              <th>Покупка, ₽</th>
              <th>Продажа, ₽</th>
              <th>Обновлено</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Загрузка...</td></tr>
            ) : (
              currencies.map((currency) => (
                <tr key={currency.code}>
                  <td>{currency.code}</td>
                  <td>{currency.name}</td>
                  <td>{Number(currency.buyRate).toFixed(2)}</td>
                  <td>{Number(currency.sellRate).toFixed(2)}</td>
                  <td>{formatDateTime(currency.updatedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="history">
        <h3>Последние изменения курсов</h3>
        {rateHistory.length === 0 && !loading ? (
          <p>История изменений пуста.</p>
        ) : (
          <ul>
            {rateHistory.map((row, i) => (
              <li key={`${row.currencyCode}-${row.changedAt}-${i}`}>
                <span>{formatDateTime(row.changedAt)}</span>
                <strong>{row.currencyCode}</strong>
                <span>
                  Покупка {Number(row.buyRate).toFixed(2)} ₽ / Продажа {Number(row.sellRate).toFixed(2)} ₽
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
