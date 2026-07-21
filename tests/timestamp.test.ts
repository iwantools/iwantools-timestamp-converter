import { describe, expect, it } from 'vitest'
import { convertDateTime, convertTimestamp, toDateTimeInputValue } from '../src/core/timestamp'

describe('convertTimestamp', () => {
  it('auto-detects a Unix seconds timestamp', () => {
    const result = convertTimestamp('0')

    expect(result).toMatchObject({
      ok: true,
      value: {
        seconds: '0',
        milliseconds: '0',
        detectedUnit: 'seconds',
        iso: '1970-01-01T00:00:00.000Z',
      },
    })
  })

  it('auto-detects a millisecond timestamp', () => {
    const result = convertTimestamp('1721001600123')

    expect(result).toMatchObject({
      ok: true,
      value: {
        seconds: '1721001600',
        milliseconds: '1721001600123',
        detectedUnit: 'milliseconds',
        iso: '2024-07-15T00:00:00.123Z',
      },
    })
  })

  it('supports negative timestamps and an explicit unit', () => {
    const result = convertTimestamp('-1', 'milliseconds')

    expect(result.value?.iso).toBe('1969-12-31T23:59:59.999Z')
    expect(result.value?.seconds).toBe('-1')
  })

  it('rejects decimal and out-of-range timestamps', () => {
    expect(convertTimestamp('1.5')).toEqual({ ok: false, error: '时间戳必须是整数。' })
    expect(convertTimestamp('8640000000000001', 'milliseconds')).toEqual({
      ok: false,
      error: '超出浏览器可表示的日期范围。',
    })
  })
})

describe('convertDateTime', () => {
  it('converts a UTC date time into both Unix units', () => {
    const result = convertDateTime('2024-07-15T00:00:00.123', 'utc')

    expect(result).toMatchObject({
      ok: true,
      value: {
        seconds: '1721001600',
        milliseconds: '1721001600123',
        iso: '2024-07-15T00:00:00.123Z',
      },
    })
  })

  it('rejects an impossible calendar date', () => {
    expect(convertDateTime('2024-02-30T12:00:00', 'utc')).toEqual({
      ok: false,
      error: '日期时间无效，或处于本地时区不存在的夏令时区间。',
    })
  })

  it('preserves years below 100 instead of applying the Date constructor offset', () => {
    const result = convertDateTime('0042-07-15T00:00:00', 'utc')

    expect(result.value?.iso).toBe('0042-07-15T00:00:00.000Z')
  })
})

describe('toDateTimeInputValue', () => {
  it('formats a Date for a UTC datetime-local input', () => {
    expect(toDateTimeInputValue(new Date('2024-07-15T00:00:00.000Z'), 'utc')).toBe('2024-07-15T00:00:00')
  })
})
