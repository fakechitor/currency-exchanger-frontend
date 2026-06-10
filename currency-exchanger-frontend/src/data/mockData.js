export const supportedCurrencies = [
  {
    code: 'USD',
    name: 'Доллар США',
    buyRate: 89.4,
    sellRate: 91.2,
    updatedAt: '27.04.2026 09:15',
  },
  {
    code: 'EUR',
    name: 'Евро',
    buyRate: 97.8,
    sellRate: 99.9,
    updatedAt: '27.04.2026 09:12',
  },
  {
    code: 'CNY',
    name: 'Китайский юань',
    buyRate: 12.2,
    sellRate: 12.9,
    updatedAt: '27.04.2026 09:18',
  },
  {
    code: 'AED',
    name: 'Дирхам ОАЭ',
    buyRate: 24.1,
    sellRate: 25.05,
    updatedAt: '27.04.2026 08:57',
  },
]

export const rateHistory = [
  { code: 'USD', buyRate: 89.2, sellRate: 91.1, changedAt: '26.04.2026 18:30' },
  { code: 'EUR', buyRate: 97.5, sellRate: 99.6, changedAt: '26.04.2026 17:55' },
  { code: 'CNY', buyRate: 12.1, sellRate: 12.8, changedAt: '26.04.2026 16:42' },
  { code: 'AED', buyRate: 24.0, sellRate: 24.9, changedAt: '26.04.2026 16:03' },
]

export const clients = [
  { id: 'CL-1', fullName: 'Иванов Алексей Сергеевич', passport: '4512 774321', phone: '+7 999 123-45-67' },
  { id: 'CL-2', fullName: 'Смирнова Анна Павловна', passport: '4508 129554', phone: '+7 912 225-18-40' },
  { id: 'CL-3', fullName: 'Васильев Александр Андреевич', passport: '1422 321552', phone: '+7 915 550-01-77' },
]

export const operationRows = [
  {
    id: 'EX-14052',
    clientId: 'CL-1',
    client: 'Иванов А.С.',
    type: 'Покупка валюты',
    currency: 'USD',
    amount: 750,
    rate: 91.2,
    totalRub: 68400,
    dateTime: '27.04.2026 09:22',
    receipt: 'RC-14052',
  },
  {
    id: 'EX-14053',
    clientId: 'CL-2',
    client: 'Смирнова А.П.',
    type: 'Продажа валюты',
    currency: 'EUR',
    amount: 420,
    rate: 97.8,
    totalRub: 41076,
    dateTime: '27.04.2026 09:35',
    receipt: 'RC-14053',
  },
  {
    id: 'EX-14054',
    clientId: 'CL-3',
    client: 'Васильев А.А.',
    type: 'Покупка валюты',
    currency: 'AED',
    amount: 960,
    rate: 25.05,
    totalRub: 24048,
    dateTime: '27.04.2026 10:03',
    receipt: 'RC-14054',
  },
]

export const reportSummary = [
  { label: 'Операций за день', value: '128', hint: '+14% к вчера' },
  { label: 'Объём покупок', value: '4 280 000 ₽', hint: 'USD / EUR лидируют' },
  { label: 'Объём продаж', value: '3 960 000 ₽', hint: 'CNY растет 2-й день' },
  { label: 'Средний чек', value: '64 500 ₽', hint: 'в пределах плана' },
]
