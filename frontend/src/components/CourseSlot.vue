<script setup>
import { ref, watch } from 'vue'
import PlaceInfo from './common/PlaceInfo.vue'
import PlacePhoto from './common/PlacePhoto.vue'
import KindTile from './common/KindTile.vue'
import { areas, kinds } from '@/utils/trip'
import { motionAllowed } from '@/utils/motion'
const props = defineProps({
  item: Object,
  day: String,
  editable: Boolean,
  busy: Boolean,
  selected: Boolean,
  changed: Boolean,
  previousName: String,
  pending: Boolean,
  fixed: Boolean,
})
// hover: 이 줄에 커서나 포커스가 있는 동안 같은 장소를 지도에서 띄운다.
defineEmits(['alternatives', 'select', 'hover'])
const animated = () => props.editable && motionAllowed()
const content = ref(null)
const heldHeight = ref('')
// 교체 사유가 DOM에 들어오기 전에 기존 본문 높이를 잰다.
watch(
  () => props.item.place.id,
  () => {
    heldHeight.value = animated() ? content.value.getBoundingClientRect().height + 'px' : ''
  },
)
function releaseHeight() {
  heldHeight.value = ''
}
</script>
<template>
  <li
    :id="'slot-' + item.place.id"
    class="slot-group"
    :style="{ '--i': item.order - 1 }"
    @mouseenter="$emit('hover', item.place.id)"
    @mouseleave="$emit('hover', undefined)"
    @focusin="$emit('hover', item.place.id)"
    @focusout="$emit('hover', undefined)"
  >
    <article class="slot" :class="{ selected, changed, pending, editable }">
      <div class="slot-side">
        <button type="button" class="slot-when" :aria-pressed="selected" @click="$emit('select')">
          <time>{{ item.time }}</time>
          <span class="slot-kind"
            ><KindTile :kind="item.place.kind" size="icon" />{{ kinds[item.place.kind] }}</span
          >
          <span class="pin number">{{ item.order }}</span>
        </button>
        <span v-if="fixed" class="place-label">그대로 둬요</span>
        <span v-else-if="changed" class="place-label">변경됨</span>
      </div>
      <div class="slot-main">
        <div
          ref="content"
          class="slot-content"
          :style="heldHeight ? { height: heldHeight, overflow: 'clip' } : undefined"
        >
          <Transition
            name="slot-place"
            mode="out-in"
            :css="animated()"
            @after-enter="releaseHeight"
            @enter-cancelled="releaseHeight"
          >
            <div :key="item.place.id" class="slot-place">
              <PlacePhoto :place="item.place" size="sm" :fallback="false" tilt />
              <h3>
                <RouterLink
                  :to="{
                    path: '/places/' + item.place.id,
                    query: { date: day, time: item.time, area: item.area },
                  }"
                  >{{ item.place.name }}</RouterLink
                >
              </h3>
              <PlaceInfo :place="item.place" :check="item.check" />
              <p v-if="item.area !== 'any'" class="fine">필수 구역 {{ areas[item.area] }}</p>
              <p v-if="previousName" class="previous-place fine" :title="previousName">
                이전: {{ previousName }}
              </p>
            </div>
          </Transition>
          <slot />
        </div>
        <div v-if="editable" class="slot-foot">
          <div class="actions">
            <slot name="undo" />
            <button
              :id="'show-options-' + item.order"
              class="outline"
              :disabled="busy"
              @click="$emit('alternatives')"
            >
              다른 곳 보기
            </button>
          </div>
        </div>
      </div>
    </article>
    <slot name="alternatives" />
  </li>
</template>
