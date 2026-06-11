import '@testing-library/jest-dom'

// Node.js v22+ defines localStorage as an experimental getter/setter that returns
// undefined unless --localstorage-file is provided. Override it with a proper mock
// so jsdom tests can use localStorage normally.
const localStorageMock = {
  store: {},
  getItem(key) { return this.store[key] ?? null },
  setItem(key, value) { this.store[key] = String(value) },
  removeItem(key) { delete this.store[key] },
  clear() { this.store = {} },
}
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  configurable: true,
  writable: true,
})
