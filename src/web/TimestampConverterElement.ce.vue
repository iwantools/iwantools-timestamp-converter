<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  convertDateTime,
  convertTimestamp,
  toDateTimeInputValue,
  type DateTimeZone,
  type TimestampUnit,
} from '@/core/timestamp'

const initialNow = new Date()
const timestampInput = ref(String(initialNow.getTime()))
const timestampUnit = ref<TimestampUnit>('auto')
const dateTimeZone = ref<DateTimeZone>('local')
const dateTimeInput = ref(toDateTimeInputValue(initialNow, dateTimeZone.value))
const copyMessage = ref('')

const timestampResult = computed(() => convertTimestamp(timestampInput.value, timestampUnit.value))
const dateTimeResult = computed(() => convertDateTime(dateTimeInput.value, dateTimeZone.value))

async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    textarea.remove()
  }

  copyMessage.value = `${label}已复制`
  window.setTimeout(() => {
    copyMessage.value = ''
  }, 1600)
}

function useCurrentTime() {
  const now = new Date()
  timestampInput.value = String(now.getTime())
  timestampUnit.value = 'milliseconds'
  dateTimeInput.value = toDateTimeInputValue(now, dateTimeZone.value)
}

function clearAll() {
  timestampInput.value = ''
  dateTimeInput.value = ''
  copyMessage.value = ''
}

function switchDateTimeZone(zone: DateTimeZone) {
  const previous = dateTimeResult.value
  dateTimeZone.value = zone

  if (previous.ok && previous.value) {
    dateTimeInput.value = toDateTimeInputValue(new Date(previous.value.epochMilliseconds), zone)
  }
}
</script>

<template>
  <section class="converter" aria-labelledby="timestamp-converter-title">
    <div class="converter__bar">
      <div>
        <span class="converter__signal" aria-hidden="true" />
        <strong id="timestamp-converter-title">TIMESTAMP CONVERTER</strong>
        <span>LOCAL PROCESSING</span>
      </div>
      <div class="converter__actions">
        <button type="button" @click="useCurrentTime">使用当前时间</button>
        <button type="button" @click="clearAll">清空</button>
      </div>
    </div>

    <div class="converter__grid">
      <section class="panel" aria-labelledby="timestamp-to-date-title">
        <div class="panel__heading">
          <span>01</span>
          <div>
            <p>UNIX → DATE</p>
            <h2 id="timestamp-to-date-title">时间戳转日期</h2>
          </div>
        </div>

        <label class="field">
          <span>Unix 时间戳</span>
          <input
            v-model="timestampInput"
            inputmode="numeric"
            autocomplete="off"
            placeholder="例如 1721001600"
          >
        </label>

        <fieldset class="segments">
          <legend>输入单位</legend>
          <label><input v-model="timestampUnit" type="radio" value="auto"> 自动识别</label>
          <label><input v-model="timestampUnit" type="radio" value="seconds"> 秒</label>
          <label><input v-model="timestampUnit" type="radio" value="milliseconds"> 毫秒</label>
        </fieldset>

        <p v-if="!timestampResult.ok" class="error" role="alert">{{ timestampResult.error }}</p>
        <div v-else-if="timestampResult.value" class="results" aria-live="polite">
          <div class="result result--primary">
            <span>本地时间</span>
            <strong>{{ timestampResult.value.local }}</strong>
            <button type="button" @click="copyText(timestampResult.value.local, '本地时间')">复制</button>
          </div>
          <div class="result">
            <span>UTC / ISO 8601</span>
            <strong>{{ timestampResult.value.iso }}</strong>
            <button type="button" @click="copyText(timestampResult.value.iso, 'UTC 时间')">复制</button>
          </div>
          <p class="detected">识别为{{ timestampResult.value.detectedUnit === 'seconds' ? '秒' : '毫秒' }}时间戳</p>
        </div>
      </section>

      <section class="panel" aria-labelledby="date-to-timestamp-title">
        <div class="panel__heading">
          <span>02</span>
          <div>
            <p>DATE → UNIX</p>
            <h2 id="date-to-timestamp-title">日期转时间戳</h2>
          </div>
        </div>

        <label class="field">
          <span>日期与时间</span>
          <input v-model="dateTimeInput" type="datetime-local" step="1">
        </label>

        <fieldset class="segments">
          <legend>输入时区</legend>
          <label>
            <input
              :checked="dateTimeZone === 'local'"
              type="radio"
              value="local"
              @change="switchDateTimeZone('local')"
            >
            本地时区
          </label>
          <label>
            <input
              :checked="dateTimeZone === 'utc'"
              type="radio"
              value="utc"
              @change="switchDateTimeZone('utc')"
            >
            UTC
          </label>
        </fieldset>

        <p v-if="!dateTimeResult.ok" class="error" role="alert">{{ dateTimeResult.error }}</p>
        <div v-else-if="dateTimeResult.value" class="results" aria-live="polite">
          <div class="result result--primary">
            <span>秒</span>
            <strong>{{ dateTimeResult.value.seconds }}</strong>
            <button type="button" @click="copyText(dateTimeResult.value.seconds, '秒时间戳')">复制</button>
          </div>
          <div class="result">
            <span>毫秒</span>
            <strong>{{ dateTimeResult.value.milliseconds }}</strong>
            <button type="button" @click="copyText(dateTimeResult.value.milliseconds, '毫秒时间戳')">复制</button>
          </div>
        </div>
      </section>
    </div>

    <footer class="converter__footer">
      <p><span aria-hidden="true">●</span> 输入只在当前浏览器处理，不会上传或保存。</p>
      <p class="copy-status" role="status">{{ copyMessage }}</p>
    </footer>
  </section>
</template>

<style>
:host {
  display: block;
  color: #e6f7ff;
  color-scheme: dark;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* { box-sizing: border-box; }
button, input { font: inherit; }

.converter {
  overflow: hidden;
  border: 1px solid rgba(56, 191, 235, 0.34);
  border-radius: 14px;
  background:
    radial-gradient(circle at 82% 10%, rgba(0, 177, 255, 0.12), transparent 24rem),
    #03111d;
  box-shadow: 0 24px 72px rgba(0, 0, 0, 0.3);
}

.converter__bar,
.converter__footer {
  display: flex;
  min-height: 52px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 18px;
  border-bottom: 1px solid rgba(56, 191, 235, 0.16);
  background: rgba(1, 10, 18, 0.78);
}

.converter__bar > div,
.converter__actions { display: flex; align-items: center; gap: 10px; }
.converter__bar strong { font: 800 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .1em; }
.converter__bar span:not(.converter__signal) { color: #5f7e90; font: 700 9px/1 ui-monospace, monospace; }
.converter__signal { width: 7px; height: 7px; border-radius: 50%; background: #36e6ad; box-shadow: 0 0 10px #36e6ad; }

button {
  min-height: 34px;
  padding: 7px 11px;
  border: 1px solid rgba(71, 185, 226, .28);
  border-radius: 6px;
  color: #a7c6d6;
  background: rgba(7, 36, 55, .72);
  cursor: pointer;
}
button:hover, button:focus-visible { border-color: #42dfff; color: #e9fbff; outline: none; }

.converter__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.panel { min-width: 0; padding: 28px; }
.panel + .panel { border-left: 1px solid rgba(56, 191, 235, .16); }
.panel__heading { display: flex; gap: 13px; align-items: center; margin-bottom: 24px; }
.panel__heading > span { display: grid; width: 38px; height: 38px; place-items: center; border: 1px solid rgba(69, 211, 255, .45); border-radius: 9px; color: #55dcff; background: rgba(8, 62, 89, .5); font: 800 11px/1 ui-monospace, monospace; }
.panel__heading p { margin: 0 0 4px; color: #4ecff4; font: 800 9px/1 ui-monospace, monospace; letter-spacing: .12em; }
.panel__heading h2 { margin: 0; font-size: 20px; letter-spacing: -.03em; }

.field { display: grid; gap: 8px; }
.field > span, .segments legend { color: #7f9bac; font-size: 11px; font-weight: 750; }
.field input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid rgba(66, 178, 221, .3);
  border-radius: 8px;
  color: #effbff;
  background: rgba(1, 11, 19, .82);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 14px;
}
.field input:focus { border-color: #42dfff; box-shadow: 0 0 0 3px rgba(66, 223, 255, .08); outline: none; }

.segments { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 20px; padding: 0; border: 0; }
.segments legend { margin-bottom: 8px; }
.segments label { position: relative; display: inline-flex; min-height: 34px; align-items: center; padding: 6px 10px; border: 1px solid rgba(66, 178, 221, .2); border-radius: 6px; color: #7f9bac; background: rgba(5, 27, 43, .65); font-size: 11px; font-weight: 700; cursor: pointer; }
.segments label:has(input:checked) { border-color: rgba(66, 223, 255, .65); color: #e5faff; background: rgba(25, 118, 151, .22); }
.segments input { position: absolute; opacity: 0; }
.segments label:has(input:focus-visible) { outline: 2px solid #42dfff; outline-offset: 2px; }

.results { display: grid; gap: 9px; }
.result { display: grid; grid-template-columns: 1fr auto; gap: 5px 12px; align-items: center; min-height: 70px; padding: 12px 13px; border: 1px solid rgba(51, 151, 194, .18); border-radius: 8px; background: rgba(3, 24, 38, .68); }
.result--primary { border-color: rgba(45, 224, 176, .27); background: linear-gradient(90deg, rgba(16, 104, 81, .13), rgba(3, 24, 38, .7)); }
.result span { color: #6f8c9d; font-size: 10px; font-weight: 750; }
.result strong { min-width: 0; overflow-wrap: anywhere; font: 750 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
.result button { grid-row: 1 / 3; grid-column: 2; min-height: 30px; font-size: 10px; }
.detected { margin: 2px 0 0; color: #527384; font-size: 10px; text-align: right; }
.error { min-height: 70px; margin: 0; padding: 14px; border: 1px solid rgba(255, 101, 119, .35); border-radius: 8px; color: #ff9caa; background: rgba(106, 25, 42, .15); font-size: 12px; line-height: 1.6; }

.converter__footer { min-height: 48px; border-top: 1px solid rgba(56, 191, 235, .16); border-bottom: 0; color: #668697; font-size: 10px; }
.converter__footer p { margin: 0; }
.converter__footer p:first-child span { margin-right: 6px; color: #36e6ad; }
.copy-status { min-height: 1em; color: #55dcff; font-weight: 750; }

@media (max-width: 760px) {
  .converter__grid { grid-template-columns: 1fr; }
  .panel { padding: 23px 18px; }
  .panel + .panel { border-top: 1px solid rgba(56, 191, 235, .16); border-left: 0; }
}

@media (max-width: 520px) {
  .converter__bar { align-items: flex-start; flex-direction: column; }
  .converter__actions { width: 100%; }
  .converter__actions button { flex: 1; }
  .converter__footer { align-items: flex-start; flex-direction: column; }
}
</style>
