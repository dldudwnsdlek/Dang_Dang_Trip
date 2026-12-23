import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { longDate } from '@/utils/date'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-22T01:00:00Z'))
})
afterEach(() => vi.useRealTimers())

it('화면에 보이는 날짜는 월·일·요일로 쓰고 올해가 아니면 연도를 붙인다', () => {
  expect(longDate('2026-12-23')).toBe('12월 23일 수요일')
  expect(longDate('2025-12-20')).toBe('2025년 12월 20일 토요일')
  expect(longDate('2027-01-04')).toBe('2027년 1월 4일 월요일')
})

it('날짜가 없거나 형식이 다르면 받은 값을 그대로 보여 준다', () => {
  expect(longDate(undefined)).toBe('')
  expect(longDate('미정')).toBe('미정')
})
