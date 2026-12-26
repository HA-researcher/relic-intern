import { expect, test, vi } from 'vitest'

vi.stubGlobal('document', { documentElement: { classList: { contains: () => true } } })
const { seasonOf } = await import('./scene')

test('月から季節を決める', () => {
  const months = ['01', '02', '03', '05', '06', '08', '09', '11', '12']
  expect(months.map((m) => seasonOf(`2026-${m}-15`))).toEqual([3, 3, 0, 0, 1, 1, 2, 2, 3])
})
