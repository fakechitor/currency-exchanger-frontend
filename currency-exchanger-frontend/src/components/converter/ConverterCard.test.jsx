import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConverterCard } from './ConverterCard.jsx'

vi.mock('../../api/client.js', () => ({
  getClients: vi.fn(),
  getCurrencies: vi.fn(),
  createOperation: vi.fn(),
  downloadReceipt: vi.fn(),
}))

import { getClients, getCurrencies, createOperation } from '../../api/client.js'

const mockClients = [
  { id: 1, fullName: 'Иванов Иван Иванович' },
  { id: 2, fullName: 'Петров Пётр Петрович' },
]

const mockCurrencies = [
  { code: 'USD', name: 'Доллар США', buyRate: '89.40', sellRate: '91.20' },
  { code: 'EUR', name: 'Евро', buyRate: '95.00', sellRate: '97.00' },
]

describe('ConverterCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getClients.mockResolvedValue(mockClients)
    getCurrencies.mockResolvedValue(mockCurrencies)
  })

  it('fetches clients and currencies on mount', async () => {
    render(<ConverterCard />)

    await waitFor(() => {
      expect(getClients).toHaveBeenCalledOnce()
      expect(getCurrencies).toHaveBeenCalledOnce()
    })
  })

  it('renders operation type selector and amount field', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getCurrencies).toHaveBeenCalled())

    expect(screen.getByLabelText('Тип операции')).toBeInTheDocument()
    expect(screen.getByLabelText('Сумма в валюте')).toBeInTheDocument()
  })

  it('execute button is disabled when no client is selected', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getCurrencies).toHaveBeenCalled())

    expect(screen.getByRole('button', { name: 'Выполнить операцию' })).toBeDisabled()
  })

  it('shows "Не найден" when client search has no match', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getClients).toHaveBeenCalled())

    expect(screen.getByText(/Не найден/)).toBeInTheDocument()
  })

  it('shows limit exceeded warning when amount exceeds 1000', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getCurrencies).toHaveBeenCalled())

    const amountInput = screen.getByLabelText('Сумма в валюте')
    await userEvent.clear(amountInput)
    await userEvent.type(amountInput, '1500')

    expect(screen.getByText(/Лимит превышен/)).toBeInTheDocument()
  })

  it('shows ok status when amount is within limit', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getCurrencies).toHaveBeenCalled())

    const amountInput = screen.getByLabelText('Сумма в валюте')
    await userEvent.clear(amountInput)
    await userEvent.type(amountInput, '500')

    expect(screen.getByText(/Ограничение соблюдено/)).toBeInTheDocument()
  })

  it('displays correct rate based on operation type', async () => {
    render(<ConverterCard />)
    await waitFor(() => expect(getCurrencies).toHaveBeenCalled())

    const typeSelect = screen.getByLabelText('Тип операции')
    await userEvent.selectOptions(typeSelect, 'buy')

    expect(screen.getByText(/89\.40 ₽/)).toBeInTheDocument()
  })

  it('executes operation and shows result modal on success', async () => {
    const operationResult = {
      id: 10,
      clientName: 'Иванов Иван Иванович',
      currencyCode: 'USD',
      amount: '100',
      rate: '91.20',
      totalRub: '9120.00',
    }
    createOperation.mockResolvedValue(operationResult)

    render(<ConverterCard />)
    await waitFor(() => expect(getClients).toHaveBeenCalled())

    const clientInput = screen.getByLabelText('Клиент')
    await userEvent.type(clientInput, '1 — Иванов Иван Иванович')

    await userEvent.click(screen.getByRole('button', { name: 'Выполнить операцию' }))

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Результат операции' })).toBeInTheDocument()
      expect(screen.getByText('ID операции:')).toBeInTheDocument()
    })
  })

  it('shows error message when operation fails', async () => {
    createOperation.mockRejectedValue(new Error('422'))

    render(<ConverterCard />)
    await waitFor(() => expect(getClients).toHaveBeenCalled())

    const clientInput = screen.getByLabelText('Клиент')
    await userEvent.type(clientInput, '1 — Иванов Иван Иванович')

    await userEvent.click(screen.getByRole('button', { name: 'Выполнить операцию' }))

    await waitFor(() => {
      expect(screen.getByText('Не удалось выполнить операцию')).toBeInTheDocument()
    })
  })
})
