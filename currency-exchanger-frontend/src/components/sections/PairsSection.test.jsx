import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PairsSection } from './PairsSection.jsx'

vi.mock('../../api/client.js', () => ({
  getClients: vi.fn(),
  createClient: vi.fn(),
  getOperations: vi.fn(),
}))

import { getClients, createClient, getOperations } from '../../api/client.js'

const mockClients = [
  { id: 1, fullName: 'Иванов Иван Иванович', passport: '4510 123456', phone: '+7 916 100-01-01' },
  { id: 2, fullName: 'Петров Пётр Петрович', passport: '4511 654321', phone: '+7 916 200-02-02' },
]

const today = new Date().toISOString().slice(0, 10)

describe('PairsSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getClients.mockResolvedValue(mockClients)
    getOperations.mockResolvedValue([])
  })

  it('renders client list after data loads', async () => {
    render(<PairsSection />)

    await waitFor(() => {
      expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()
      expect(screen.getByText('Петров Пётр Петрович')).toBeInTheDocument()
    })
  })

  it('shows loading indicator while fetching', () => {
    getClients.mockReturnValue(new Promise(() => {}))
    render(<PairsSection />)

    expect(screen.getByText('Загрузка...')).toBeInTheDocument()
  })

  it('shows empty message when no clients match', async () => {
    getClients.mockResolvedValue([])
    render(<PairsSection />)

    await waitFor(() => {
      expect(screen.getByText('По текущему запросу клиенты не найдены.')).toBeInTheDocument()
    })
  })

  it('calls getClients with search params on "Найти" click', async () => {
    render(<PairsSection />)
    await waitFor(() => expect(getClients).toHaveBeenCalled())
    vi.clearAllMocks()
    getClients.mockResolvedValue(mockClients)

    const searchInput = screen.getByPlaceholderText('Введите значение для поиска')
    await userEvent.type(searchInput, 'Иванов')
    await userEvent.click(screen.getByRole('button', { name: 'Найти' }))

    expect(getClients).toHaveBeenCalledWith('fullName', 'Иванов')
  })

  it('triggers search on Enter key press', async () => {
    render(<PairsSection />)
    await waitFor(() => expect(getClients).toHaveBeenCalled())
    vi.clearAllMocks()
    getClients.mockResolvedValue(mockClients)

    const searchInput = screen.getByPlaceholderText('Введите значение для поиска')
    await userEvent.type(searchInput, 'Петров{Enter}')

    expect(getClients).toHaveBeenCalledWith('fullName', 'Петров')
  })

  it('opens client details modal showing passport and phone', async () => {
    render(<PairsSection />)
    await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))

    await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])

    await waitFor(() => {
      const dialog = screen.getByRole('dialog', { name: 'Информация о клиенте' })
      expect(dialog).toBeInTheDocument()
      expect(within(dialog).getByText('4510 123456')).toBeInTheDocument()
      expect(within(dialog).getByText('+7 916 100-01-01')).toBeInTheDocument()
    })
  })

  it('closes client details modal on "Закрыть" click', async () => {
    render(<PairsSection />)
    await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))

    await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])
    await waitFor(() => screen.getByRole('dialog', { name: 'Информация о клиенте' }))

    await userEvent.click(screen.getByRole('button', { name: 'Закрыть' }))

    expect(screen.queryByRole('dialog', { name: 'Информация о клиенте' })).not.toBeInTheDocument()
  })

  describe('daily limit display', () => {
    it('shows 0 used when client has no operations today', async () => {
      render(<PairsSection />)
      await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))
      await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])

      await waitFor(() => {
        expect(screen.getByText(/0 \/ 1000 единиц/)).toBeInTheDocument()
      })
    })

    it('shows remaining limit for partial usage', async () => {
      getOperations.mockResolvedValue([
        { id: 1, type: 'BUY', currencyCode: 'USD', amount: '300', rate: '89.40', totalRub: '26820', dateTime: `${today}T10:00:00` },
      ])

      render(<PairsSection />)
      await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))
      await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])

      await waitFor(() => {
        expect(screen.getByText(/осталось 700/)).toBeInTheDocument()
      })
    })

    it('shows limit exhausted when daily usage reaches 1000', async () => {
      getOperations.mockResolvedValue([
        { id: 1, type: 'BUY', currencyCode: 'USD', amount: '1000', rate: '89.40', totalRub: '89400', dateTime: `${today}T10:00:00` },
      ])

      render(<PairsSection />)
      await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))
      await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])

      await waitFor(() => {
        expect(screen.getByText(/лимит исчерпан/)).toBeInTheDocument()
      })
    })

    it('ignores operations from previous days in daily total', async () => {
      getOperations.mockResolvedValue([
        { id: 1, type: 'BUY', currencyCode: 'USD', amount: '800', rate: '89.40', totalRub: '71520', dateTime: '2026-01-01T10:00:00' },
      ])

      render(<PairsSection />)
      await waitFor(() => screen.getAllByRole('button', { name: 'Подробнее' }))
      await userEvent.click(screen.getAllByRole('button', { name: 'Подробнее' })[0])

      await waitFor(() => {
        expect(screen.getByText(/0 \/ 1000 единиц/)).toBeInTheDocument()
      })
    })
  })

  describe('add client form', () => {
    it('opens create modal on "Добавить клиента" click', async () => {
      render(<PairsSection />)
      await waitFor(() => expect(getClients).toHaveBeenCalled())

      await userEvent.click(screen.getByRole('button', { name: 'Добавить клиента' }))

      expect(screen.getByRole('dialog', { name: 'Добавление клиента' })).toBeInTheDocument()
    })

    it('creates client and closes modal on valid submit', async () => {
      const newClient = { id: 3, fullName: 'Сидоров Сидор Сидорович', passport: '4512 111111', phone: '+7 900 000-00-03' }
      createClient.mockResolvedValue(newClient)

      render(<PairsSection />)
      await waitFor(() => expect(getClients).toHaveBeenCalled())

      await userEvent.click(screen.getByRole('button', { name: 'Добавить клиента' }))
      const dialog = screen.getByRole('dialog', { name: 'Добавление клиента' })

      await userEvent.type(within(dialog).getByLabelText('ФИО'), 'Сидоров Сидор Сидорович')
      await userEvent.type(within(dialog).getByLabelText('Паспорт'), '4512 111111')
      await userEvent.type(within(dialog).getByLabelText('Номер'), '+7 900 000-00-03')
      await userEvent.click(within(dialog).getByRole('button', { name: 'Создать' }))

      await waitFor(() => {
        expect(createClient).toHaveBeenCalledWith('Сидоров Сидор Сидорович', '4512 111111', '+7 900 000-00-03')
        expect(screen.queryByRole('dialog', { name: 'Добавление клиента' })).not.toBeInTheDocument()
      })
    })

    it('shows duplicate passport error when creation fails', async () => {
      createClient.mockRejectedValue(new Error('409'))

      render(<PairsSection />)
      await waitFor(() => expect(getClients).toHaveBeenCalled())

      await userEvent.click(screen.getByRole('button', { name: 'Добавить клиента' }))
      const dialog = screen.getByRole('dialog', { name: 'Добавление клиента' })

      await userEvent.type(within(dialog).getByLabelText('ФИО'), 'Кто-то')
      await userEvent.type(within(dialog).getByLabelText('Паспорт'), '4510 123456')
      await userEvent.type(within(dialog).getByLabelText('Номер'), '+7 900 000-00-00')
      await userEvent.click(within(dialog).getByRole('button', { name: 'Создать' }))

      await waitFor(() => {
        expect(screen.getByText('Клиент с таким паспортом уже существует')).toBeInTheDocument()
      })
    })

    it('closes modal on "Отмена" without submitting', async () => {
      render(<PairsSection />)
      await waitFor(() => expect(getClients).toHaveBeenCalled())

      await userEvent.click(screen.getByRole('button', { name: 'Добавить клиента' }))
      await userEvent.click(screen.getByRole('button', { name: 'Отмена' }))

      expect(screen.queryByRole('dialog', { name: 'Добавление клиента' })).not.toBeInTheDocument()
      expect(createClient).not.toHaveBeenCalled()
    })
  })
})
