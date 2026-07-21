import { defineCustomElement } from 'vue'
import TimestampConverterElement from './TimestampConverterElement.ce.vue'

export const TIMESTAMP_CONVERTER_TAG = 'iw-timestamp-converter'

export function registerTimestampConverter() {
  if (!customElements.get(TIMESTAMP_CONVERTER_TAG)) {
    customElements.define(TIMESTAMP_CONVERTER_TAG, defineCustomElement(TimestampConverterElement))
  }
}

registerTimestampConverter()
