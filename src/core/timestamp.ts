export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds'
export type DateTimeZone = 'local' | 'utc'

export interface TimestampConversion {
  epochMilliseconds: number
  milliseconds: string
  seconds: string
  detectedUnit: Exclude<TimestampUnit, 'auto'>
  iso: string
  utc: string
  local: string
}

export interface ConversionResult {
  ok: boolean
  value?: TimestampConversion
  error?: string
}

const MAX_DATE_MILLISECONDS = 8_640_000_000_000_000n
const AUTO_SECONDS_LIMIT = 100_000_000_000n
const INTEGER_PATTERN = /^[+-]?\d+$/
const DATE_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/

function failure(error: string): ConversionResult {
  return { ok: false, error }
}

function formatLocal(date: Date): string {
  const formatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hour12: false,
    timeZoneName: 'short',
  })

  return formatter.format(date)
}

function toUnixSeconds(epochMilliseconds: bigint): bigint {
  if (epochMilliseconds >= 0n) {
    return epochMilliseconds / 1000n
  }

  return -((-epochMilliseconds + 999n) / 1000n)
}

function conversionFromMilliseconds(
  epochMilliseconds: bigint,
  detectedUnit: Exclude<TimestampUnit, 'auto'>,
): ConversionResult {
  if (epochMilliseconds < -MAX_DATE_MILLISECONDS || epochMilliseconds > MAX_DATE_MILLISECONDS) {
    return failure('超出浏览器可表示的日期范围。')
  }

  const numericMilliseconds = Number(epochMilliseconds)
  const date = new Date(numericMilliseconds)

  if (Number.isNaN(date.getTime())) {
    return failure('无法转换为有效日期。')
  }

  return {
    ok: true,
    value: {
      epochMilliseconds: numericMilliseconds,
      milliseconds: epochMilliseconds.toString(),
      seconds: toUnixSeconds(epochMilliseconds).toString(),
      detectedUnit,
      iso: date.toISOString(),
      utc: date.toUTCString(),
      local: formatLocal(date),
    },
  }
}

export function convertTimestamp(input: string, unit: TimestampUnit = 'auto'): ConversionResult {
  const normalized = input.trim()

  if (!normalized) {
    return failure('请输入时间戳。')
  }

  if (!INTEGER_PATTERN.test(normalized)) {
    return failure('时间戳必须是整数。')
  }

  const rawValue = BigInt(normalized)
  const detectedUnit = unit === 'auto'
    ? (rawValue > -AUTO_SECONDS_LIMIT && rawValue < AUTO_SECONDS_LIMIT ? 'seconds' : 'milliseconds')
    : unit
  const epochMilliseconds = detectedUnit === 'seconds' ? rawValue * 1000n : rawValue

  return conversionFromMilliseconds(epochMilliseconds, detectedUnit)
}

interface DateTimeParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  millisecond: number
}

function parseDateTimeParts(input: string): DateTimeParts | null {
  const match = DATE_TIME_PATTERN.exec(input.trim())

  if (!match) {
    return null
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: Number(match[6] ?? 0),
    millisecond: Number((match[7] ?? '').padEnd(3, '0')),
  }
}

function partsMatch(date: Date, parts: DateTimeParts, zone: DateTimeZone): boolean {
  const values = zone === 'utc'
    ? [
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
        date.getUTCHours(),
        date.getUTCMinutes(),
        date.getUTCSeconds(),
        date.getUTCMilliseconds(),
      ]
    : [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
        date.getMilliseconds(),
      ]

  return values.every((value, index) => value === Object.values(parts)[index])
}

export function convertDateTime(input: string, zone: DateTimeZone = 'local'): ConversionResult {
  const parts = parseDateTimeParts(input)

  if (!parts) {
    return failure('请输入 YYYY-MM-DD HH:mm:ss 格式的日期时间。')
  }

  const date = new Date(0)

  if (zone === 'utc') {
    date.setUTCFullYear(parts.year, parts.month - 1, parts.day)
    date.setUTCHours(parts.hour, parts.minute, parts.second, parts.millisecond)
  } else {
    date.setFullYear(parts.year, parts.month - 1, parts.day)
    date.setHours(parts.hour, parts.minute, parts.second, parts.millisecond)
  }

  const timestamp = date.getTime()

  if (!partsMatch(date, parts, zone)) {
    return failure('日期时间无效，或处于本地时区不存在的夏令时区间。')
  }

  return conversionFromMilliseconds(BigInt(timestamp), 'milliseconds')
}

export function toDateTimeInputValue(date: Date, zone: DateTimeZone = 'local'): string {
  const values = zone === 'utc'
    ? [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds()]
    : [date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()]
  const [year, month, day, hour, minute, second] = values
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`
}
