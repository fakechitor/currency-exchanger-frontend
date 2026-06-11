const BASE_URL = 'http://localhost:8080'

const TOKEN_KEY = 'exchange_token'

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function apiFetch(path, options = {}) {
  const token = getToken()

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(error || `HTTP ${response.status}`)
  }

  const text = await response.text()
  return text ? JSON.parse(text) : null
}

export async function getCurrencies() {
  return apiFetch('/currencies')
}

export async function createCurrency(code, name) {
  return apiFetch('/currencies', {
    method: 'POST',
    body: JSON.stringify({ code, name }),
  })
}

export async function deleteCurrency(code) {
  return apiFetch(`/currencies/${code}`, { method: 'DELETE' })
}

export async function updateRates(code, buyRate, sellRate) {
  return apiFetch(`/currencies/${code}/rates`, {
    method: 'PATCH',
    body: JSON.stringify({ buyRate, sellRate }),
  })
}

export async function getRateHistory(code) {
  return apiFetch(`/currencies/${code}/rates/history`)
}

export async function getClients(by, search) {
  const params = new URLSearchParams()
  if (by) params.set('by', by)
  if (search) params.set('search', search)
  const query = params.toString()
  return apiFetch(`/clients${query ? `?${query}` : ''}`)
}

export async function createClient(fullName, passport, phone) {
  return apiFetch('/clients', {
    method: 'POST',
    body: JSON.stringify({ fullName, passport, phone }),
  })
}

export async function getOperations({ clientId, type, currencyCode, dateFrom, dateTo } = {}) {
  const params = new URLSearchParams()
  if (clientId) params.set('clientId', clientId)
  if (type) params.set('type', type)
  if (currencyCode) params.set('currencyCode', currencyCode)
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  const query = params.toString()
  return apiFetch(`/operations${query ? `?${query}` : ''}`)
}

export async function createOperation(clientId, currencyCode, type, amount) {
  return apiFetch('/operations', {
    method: 'POST',
    body: JSON.stringify({ clientId, currencyCode, type, amount }),
  })
}

export async function downloadReceipt(id) {
  const token = getToken()
  const response = await fetch(`${BASE_URL}/operations/${id}/receipt`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const text = await response.text()
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `receipt-${id}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

export async function getOperators(by, search) {
  const params = new URLSearchParams()
  if (by) params.set('by', by)
  if (search) params.set('search', search)
  const query = params.toString()
  return apiFetch(`/operators${query ? `?${query}` : ''}`)
}

export async function createOperator(name, login, email, password, role) {
  return apiFetch('/operators', {
    method: 'POST',
    body: JSON.stringify({ name, login, email, password, role }),
  })
}

export async function updateOperatorRole(id, role) {
  return apiFetch(`/operators/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export async function deleteOperator(id) {
  return apiFetch(`/operators/${id}`, { method: 'DELETE' })
}

export async function login(loginValue, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ login: loginValue, password }),
  })

  saveToken(data.token)
  return data
}
