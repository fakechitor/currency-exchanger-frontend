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

export async function login(loginValue, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ login: loginValue, password }),
  })

  saveToken(data.token)
  return data
}
