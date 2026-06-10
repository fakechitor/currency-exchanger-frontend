import { operationRows, reportSummary } from '../../data/mockData.js'

export function ReportsSection() {
  return (
    <section id="reports" className="card card--reports">
      <div className="section-header">
        <h2>Отчеты и аналитика</h2>
        <p>Формирование отчета за период, анализ объемов операций и сравнение интервалов.</p>
      </div>

      <div className="report-filters">
        <div className="field">
          <label htmlFor="dateFrom">Период с</label>
          <input id="dateFrom" type="date" defaultValue="2026-04-20" />
        </div>
        <div className="field">
          <label htmlFor="dateTo">По</label>
          <input id="dateTo" type="date" defaultValue="2026-04-27" />
        </div>
        <div className="field">
          <label htmlFor="compareMode">Режим сравнения</label>
          <select id="compareMode" defaultValue="prev-week">
            <option value="prev-day">С предыдущим днем</option>
            <option value="prev-week">С прошлой неделей</option>
            <option value="prev-month">С прошлым месяцем</option>
          </select>
        </div>
        <button type="button" className="button button--primary">
          Сформировать отчет
        </button>
      </div>

      <div className="report-grid">
        {reportSummary.map((item) => (
          <article key={item.label} className="summary-card">
            <p>{item.label}</p>
            <strong>{item.value}</strong>
            <span>{item.hint}</span>
          </article>
        ))}
      </div>

      <article className="subcard report-operations">
        <h3>Операции за текущую смену</h3>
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
                <th>Чек</th>
              </tr>
            </thead>
            <tbody>
              {operationRows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.client}</td>
                  <td>{row.type}</td>
                  <td>{row.currency}</td>
                  <td>{row.amount}</td>
                  <td>{row.rate.toFixed(2)}</td>
                  <td>{row.totalRub.toLocaleString('ru-RU')}</td>
                  <td>{row.dateTime}</td>
                  <td>{row.receipt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}
