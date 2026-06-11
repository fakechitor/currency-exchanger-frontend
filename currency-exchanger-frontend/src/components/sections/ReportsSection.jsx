import { useEffect, useState } from 'react'
import { getOperations } from '../../api/client.js'

const TYPE_LABEL = { BUY: 'Покупка валюты', SELL: 'Продажа валюты' }

function toISOLocal(dateStr, endOfDay = false) {
  return `${dateStr}T${endOfDay ? '23:59:59' : '00:00:00'}`
}

function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ru-RU')
}

function calcSummary(operations) {
  const total = operations.length
  const buyOps = operations.filter((op) => op.type === 'BUY')
  const sellOps = operations.filter((op) => op.type === 'SELL')
  const buyVolume = buyOps.reduce((sum, op) => sum + Number(op.totalRub), 0)
  const sellVolume = sellOps.reduce((sum, op) => sum + Number(op.totalRub), 0)
  const avg = total > 0 ? (buyVolume + sellVolume) / total : 0

  return [
    { label: 'Операций за период', value: String(total), hint: `Покупок: ${buyOps.length}, продаж: ${sellOps.length}` },
    { label: 'Объём покупок', value: buyVolume.toLocaleString('ru-RU') + ' ₽', hint: '' },
    { label: 'Объём продаж', value: sellVolume.toLocaleString('ru-RU') + ' ₽', hint: '' },
    { label: 'Средний чек', value: Math.round(avg).toLocaleString('ru-RU') + ' ₽', hint: '' },
  ]
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function ReportsSection() {
  const [operations, setOperations] = useState([])
  const [summary, setSummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState(todayStr())
  const [dateTo, setDateTo] = useState(todayStr())

  useEffect(() => {
    fetchOperations(todayStr(), todayStr())
  }, [])

  async function fetchOperations(from, to) {
    setLoading(true)
    try {
      const data = await getOperations({
        dateFrom: toISOLocal(from),
        dateTo: toISOLocal(to, true),
      })
      setOperations(data)
      setSummary(calcSummary(data))
    } catch {
      setOperations([])
      setSummary([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = () => fetchOperations(dateFrom, dateTo)

  return (
    <section id="reports" className="card card--reports">
      <div className="section-header">
        <h2>Отчеты и аналитика</h2>
        <p>Формирование отчета за период, анализ объемов операций.</p>
      </div>

      <div className="report-filters">
        <div className="field">
          <label htmlFor="dateFrom">Период с</label>
          <input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="dateTo">По</label>
          <input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
        <button type="button" className="button button--primary" onClick={handleSubmit} disabled={loading}>
          Сформировать отчет
        </button>
      </div>

      <div className="report-grid">
        {summary.map((item) => (
          <article key={item.label} className="summary-card">
            <p>{item.label}</p>
            <strong>{item.value}</strong>
            {item.hint && <span>{item.hint}</span>}
          </article>
        ))}
      </div>

      <article className="subcard report-operations">
        <h3>Операции за выбранный период</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Клиент</th>
                <th>Тип</th>
                <th>Валюта</th>
                <th>Сумма</th>
                <th>Курс</th>
                <th>Итого, ₽</th>
                <th>Дата и время</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8}>Загрузка...</td></tr>
              ) : operations.length === 0 ? (
                <tr><td colSpan={8}>Операций за выбранный период нет.</td></tr>
              ) : (
                operations.map((op) => (
                  <tr key={op.id}>
                    <td>{op.id}</td>
                    <td>{op.clientName}</td>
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
      </article>
    </section>
  )
}
