<script setup>
// 홈 맨 위의 산책 장면. 무리는 왼쪽에서 제자리걸음을 하고 들판이 걸음 속도로 뒤로 흘러,
// 오른쪽으로 걸어가는 것처럼 보인다. 그림을 불러오지 못하면 fail을 알려 사진으로 바꾸게 한다.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import walk from '@/data/homeWalk.json'
import { vRest } from '@/utils/motion'

const emit = defineEmits(['fail'])
const ground = ref(null)
const stage = ref(null)
const ready = ref(false)
// 뒤에서 앞으로 그리는 순서
const names = ['pair', 'dog', 'person']
const [width, height] = walk.group.map((length) => Math.round(length * walk.scale))
let request

async function load(name) {
  const sheet = new Image()
  sheet.src = `/images/home-walk-${name}.webp`
  await sheet.decode()
  return sheet
}
onMounted(async () => {
  try {
    const sheets = await Promise.all(names.map(load))
    // 불러오는 사이에 다른 화면으로 갔으면 그리지 않는다.
    if (stage.value) play(stage.value.getContext('2d'), sheets)
  } catch {
    emit('fail')
  }
})
onBeforeUnmount(() => cancelAnimationFrame(request))

function play(pen, sheets) {
  const at = (list, frame) => list[frame % list.length]
  // 사람과 강아지의 걸음 주기가 달라 목줄은 그때그때 손과 강아지 등을 이어 그린다.
  function strap([x1, y1], [x2, y2]) {
    pen.beginPath()
    pen.moveTo(x1, y1)
    pen.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 2, x2, y2)
    pen.lineWidth = 4
    pen.strokeStyle = walk.strap
    pen.stroke()
  }
  function draw(frame) {
    pen.clearRect(0, 0, width, height)
    names.forEach((name, order) => {
      if (name === 'person') strap(at(walk.grip, frame), at(walk.ring, frame))
      const { frames, cols, w, h, x, y } = walk.parts[name]
      const cell = frame % frames
      pen.drawImage(sheets[order], (cell % cols) * w, Math.floor(cell / cols) * h, w, h, x, y, w, h)
    })
  }
  // 들판의 시계를 함께 써서 들판이 멈추면 걸음도 멈춘다.
  let shown
  function tick() {
    const time = ground.value?.getAnimations()[0]?.currentTime ?? 0
    const frame = Math.floor((time / 1000) * walk.fps)
    if (frame !== shown) draw((shown = frame))
    request = requestAnimationFrame(tick)
  }
  tick()
  ready.value = true
}
</script>
<template>
  <div v-rest class="walk-field far"><i></i></div>
  <div v-rest class="walk-field near"><i ref="ground"></i></div>
  <canvas
    ref="stage"
    class="walk-group"
    :class="{ ready }"
    :width="width"
    :height="height"
  ></canvas>
</template>
