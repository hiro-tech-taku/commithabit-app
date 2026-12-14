import { beforeEach, describe, expect, it, vi } from 'vitest'
import { archiveHabit, createHabit, toggleHabitLog, updateHabit } from './actions'

const userId = 'c0a80123-4567-489a-8abc-1234567890ab'
const habitId = 'd0a80123-4567-489a-8abc-1234567890ab'

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: mocks.getUser },
    from: mocks.from,
  }),
}))

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}))

vi.mock('next/navigation', () => ({
  redirect: mocks.redirect,
}))

const query = {
  update: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  select: vi.fn(),
  maybeSingle: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getUser.mockResolvedValue({
    data: { user: { id: userId } },
    error: null,
  })
  mocks.from.mockReturnValue(query)
  query.update.mockReturnValue(query)
  query.insert.mockResolvedValue({ error: null })
  query.delete.mockReturnValue(query)
  query.eq.mockReturnValue(query)
  query.select.mockReturnValue(query)
  query.maybeSingle.mockResolvedValue({
    data: { id: habitId },
    error: null,
  })
})

function makeUpdateFormData() {
  const formData = new FormData()
  formData.set('habitId', habitId)
  formData.set('name', '  朝の読書  ')
  formData.set('category', 'reading')
  formData.set('frequency', 'daily')
  return formData
}

function makeCreateFormData() {
  const formData = new FormData()
  formData.set('name', '  朝の読書  ')
  formData.set('category', 'reading')
  formData.set('frequency', 'daily')
  return formData
}

function makeToggleFormData() {
  const formData = new FormData()
  formData.set('habitId', habitId)
  formData.set('loggedDate', '2025-01-15')
  return formData
}

describe('createHabit', () => {
  it('creates a habit for the signed-in user and redirects to the dashboard', async () => {
    await createHabit({ error: null }, makeCreateFormData())

    expect(mocks.from).toHaveBeenCalledWith('habits')
    expect(query.insert).toHaveBeenCalledWith({
      user_id: userId,
      name: '朝の読書',
      category: 'reading',
      frequency: 'daily',
    })
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard')
    expect(mocks.redirect).toHaveBeenCalledWith('/dashboard')
  })

  it('rejects invalid input without accessing the database', async () => {
    const formData = makeCreateFormData()
    formData.set('name', '  ')

    const result = await createHabit({ error: null }, formData)

    expect(result.error).toBe('習慣名を入力してください')
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('returns an error when the insert fails', async () => {
    query.insert.mockResolvedValueOnce({ error: { message: 'database unavailable' } })

    const result = await createHabit({ error: null }, makeCreateFormData())

    expect(result.error).toContain('習慣を保存できませんでした')
    expect(mocks.redirect).not.toHaveBeenCalled()
  })
})

describe('toggleHabitLog', () => {
  it('creates a log when the active habit has not been logged for that date', async () => {
    query.maybeSingle
      .mockResolvedValueOnce({ data: { id: habitId }, error: null })
      .mockResolvedValueOnce({ data: null, error: null })

    const result = await toggleHabitLog({ error: null }, makeToggleFormData())

    expect(result).toEqual({ error: null })
    expect(mocks.from).toHaveBeenNthCalledWith(1, 'habits')
    expect(mocks.from).toHaveBeenNthCalledWith(2, 'habit_logs')
    expect(query.insert).toHaveBeenCalledWith({
      habit_id: habitId,
      user_id: userId,
      logged_date: '2025-01-15',
    })
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard')
  })

  it('deletes the existing log to undo completion', async () => {
    const logId = 'e0a80123-4567-489a-8abc-1234567890ab'
    query.maybeSingle
      .mockResolvedValueOnce({ data: { id: habitId }, error: null })
      .mockResolvedValueOnce({ data: { id: logId }, error: null })
    query.delete.mockImplementationOnce(() => {
      query.eq
        .mockReturnValueOnce(query)
        .mockReturnValueOnce(Promise.resolve({ error: null }))
      return query
    })

    const result = await toggleHabitLog({ error: null }, makeToggleFormData())

    expect(result).toEqual({ error: null })
    expect(query.delete).toHaveBeenCalled()
    expect(query.eq).toHaveBeenLastCalledWith('user_id', userId)
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard')
  })

  it('rejects invalid dates without accessing the database', async () => {
    const formData = makeToggleFormData()
    formData.set('loggedDate', 'not-a-date')

    const result = await toggleHabitLog({ error: null }, formData)

    expect(result.error).toContain('日付が正しくありません')
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('does not create a log for a missing or inactive habit', async () => {
    query.maybeSingle.mockResolvedValueOnce({ data: null, error: null })

    const result = await toggleHabitLog({ error: null }, makeToggleFormData())

    expect(result.error).toContain('この習慣は見つからないか')
    expect(query.insert).not.toHaveBeenCalled()
    expect(mocks.from).toHaveBeenCalledTimes(1)
  })

  it('returns an error when the log lookup fails', async () => {
    query.maybeSingle
      .mockResolvedValueOnce({ data: { id: habitId }, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'database unavailable' } })

    const result = await toggleHabitLog({ error: null }, makeToggleFormData())

    expect(result.error).toContain('達成記録を確認できませんでした')
    expect(query.insert).not.toHaveBeenCalled()
  })
})

describe('updateHabit', () => {
  it('updates validated fields only for the signed-in user active habit', async () => {
    const result = await updateHabit({ error: null }, makeUpdateFormData())

    expect(result).toEqual({ error: null })
    expect(mocks.from).toHaveBeenCalledWith('habits')
    expect(query.update).toHaveBeenCalledWith({
      name: '朝の読書',
      category: 'reading',
      frequency: 'daily',
    })
    expect(query.eq).toHaveBeenNthCalledWith(1, 'id', habitId)
    expect(query.eq).toHaveBeenNthCalledWith(2, 'user_id', userId)
    expect(query.eq).toHaveBeenNthCalledWith(3, 'is_active', true)
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard')
  })

  it('rejects invalid input without accessing the database', async () => {
    const formData = makeUpdateFormData()
    formData.set('name', '   ')

    const result = await updateHabit({ error: null }, formData)

    expect(result.error).toBe('習慣名を入力してください')
    expect(mocks.from).not.toHaveBeenCalled()
  })
})

describe('archiveHabit', () => {
  it('soft archives only the signed-in user active habit', async () => {
    const formData = new FormData()
    formData.set('habitId', habitId)

    const result = await archiveHabit({ error: null }, formData)

    expect(result).toEqual({ error: null })
    expect(mocks.from).toHaveBeenCalledWith('habits')
    expect(query.update).toHaveBeenCalledWith({ is_active: false })
    expect(query.eq).toHaveBeenNthCalledWith(1, 'id', habitId)
    expect(query.eq).toHaveBeenNthCalledWith(2, 'user_id', userId)
    expect(query.eq).toHaveBeenNthCalledWith(3, 'is_active', true)
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard')
  })

  it('returns an authentication error without accessing the database', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    })
    const formData = new FormData()
    formData.set('habitId', habitId)

    const result = await archiveHabit({ error: null }, formData)

    expect(result.error).toContain('ログイン状態')
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('reports database failures instead of treating them as successful archives', async () => {
    query.maybeSingle.mockResolvedValue({
      data: null,
      error: { message: 'database unavailable' },
    })
    const formData = new FormData()
    formData.set('habitId', habitId)

    const result = await archiveHabit({ error: null }, formData)

    expect(result.error).toContain('アーカイブできませんでした')
    expect(mocks.revalidatePath).not.toHaveBeenCalled()
  })
})
