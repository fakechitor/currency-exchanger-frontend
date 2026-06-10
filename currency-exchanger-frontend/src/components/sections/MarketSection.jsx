import { rateHistory, supportedCurrencies } from '../../data/mockData.js'

export function MarketSection() {
  return (
    <section id="rates" className="card card--rates">
      <div className="section-header">
        <h2>Курсы валют и история изменений</h2>
        <p>Поддержка отдельных курсов покупки и продажи с фиксацией даты и времени обновления.</p>
      </div>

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
            {supportedCurrencies.map((currency) => (
              <tr key={currency.code}>
                <td>{currency.code}</td>
                <td>{currency.name}</td>
                <td>{currency.buyRate.toFixed(2)}</td>
                <td>{currency.sellRate.toFixed(2)}</td>
                <td>{currency.updatedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="history">
        <h3>Последние изменения курсов</h3>
        <ul>
          {rateHistory.map((row) => (
            <li key={`${row.code}-${row.changedAt}`}>
              <span>{row.changedAt}</span>
              <strong>{row.code}</strong>
              <span>
                Покупка {row.buyRate.toFixed(2)} ₽ / Продажа {row.sellRate.toFixed(2)} ₽
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
