import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { saveToken, getToken, clearToken, apiFetch, login } from './client.js'

describe('token helpers', () => {
  beforeEach(() => localStorage.clear())

  it('saveToken stores token in localStorage', () => {
    saveToken('abc')
    expect(localStorage.getItem('exchange_token')).toBe('abc')
  })

  it('getToken retrieves stored token', () => {
    localStorage.setItem('exchange_token', 'xyz')
    expect(getToken()).toBe('xyz')
  })

  it('getToken returns null when no token', () => {
    expect(getToken()).toBeNull()
  })

  it('clearToken removes token', () => {
    localStorage.setItem('exchange_token', 'abc')
    clearToken()
    expect(getToken()).toBeNull()
  })
})

describe('apiFetch', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => vi.unstubAllGlobals())

  it('sends Authorization header when token is set', async () => {
    saveToken('test-token')
    fetch.mockResolvedValue({ ok: true, text: () => Promise.resolve('{"id":1}') })

    await apiFetch('/test')

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/test',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      }),
    )
  })

  it('omits Authorization header when no token', async () => {
    fetch.mockResolvedValue({ ok: true, text: () => Promise.resolve('null') })

    await apiFetch('/test')

    const headers = fetch.mock.calls[0][1].headers
    expect(headers.Authorization).toBeUndefined()
  })

  it('throws on non-ok response with server message', async () => {
    fetch.mockResolvedValue({ ok: false, status: 404, text: () => Promise.resolve('Not Found') })

    await expect(apiFetch('/missing')).rejects.toThrow('Not Found')
  })

  it('throws with HTTP status when body is empty', async () => {
    fetch.mockResolvedValue({ ok: false, status: 500, text: () => Promise.resolve('') })

    await expect(apiFetch('/error')).rejects.toThrow('HTTP 500')
  })

  it('returns null for empty response body', async () => {
    fetch.mockResolvedValue({ ok: true, text: () => Promise.resolve('') })

    const result = await apiFetch('/empty')
    expect(result).toBeNull()
  })

  it('parses JSON response', async () => {
    fetch.mockResolvedValue({ ok: true, text: () => Promise.resolve('{"name":"test"}') })

    const result = await apiFetch('/data')
    expect(result).toEqual({ name: 'test' })
  })

  it('merges custom headers with defaults', async () => {
    fetch.mockResolvedValue({ ok: true, text: () => Promise.resolve('') })

    await apiFetch('/test', { headers: { 'X-Custom': 'value' } })

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'X-Custom': 'value',
        }),
      }),
    )
  })
})

describe('login', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => vi.unstubAllGlobals())

  it('saves token to localStorage and returns response data', async () => {
    fetch.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('{"token":"jwt-abc","role":"ADMIN","name":"Администратор"}'),
    })

    const result = await login('admin', 'admin123')

    expect(result.token).toBe('jwt-abc')
    expect(result.role).toBe('ADMIN')
    expect(getToken()).toBe('jwt-abc')
  })

  it('sends login and password in request body', async () => {
    fetch.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('{"token":"tok","role":"OPERATOR","name":"Оператор"}'),
    })

    await login('idemidova', 'operator123')

    const body = JSON.parse(fetch.mock.calls[0][1].body)
    expect(body).toEqual({ login: 'idemidova', password: 'operator123' })
  })
})
