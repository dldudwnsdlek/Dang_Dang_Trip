<script setup>
import { computed } from 'vue'
import { areaText } from '@/utils/place'
const props = defineProps({
  place: Object,
  check: Object,
})
// 동반 구역과 확인할 점을 쓴다. 영업시간을 확인해 달라는 안내는 화면에 두지 않는다.
const info = computed(() => {
  const notes = (props.check?.reasons ?? [])
    .filter(({ code }) => code !== 'UNKNOWN_HOURS')
    .map(({ text }) => text)
  return [areaText(props.place, props.check), notes.join(' ')].filter(Boolean).join(' · ')
})
</script>
<template>
  <p v-if="info" class="reason">{{ info }}</p>
</template>
