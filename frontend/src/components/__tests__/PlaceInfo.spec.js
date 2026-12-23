import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import PlaceInfo from '@/components/common/PlaceInfo.vue'

const place = { source: 'kcisa', source_written_at: '2022-11-30', area: null }
const hours = { code: 'UNKNOWN_HOURS', text: '수요일 영업시간을 확인해 주세요.' }
const zone = {
  code: 'AREA_UNCONFIRMED',
  text: '실내·야외 중 어디서 함께할 수 있는지 확인해 주세요.',
}
const stale = {
  code: 'STALE_DATA',
  text: '자료가 2년 넘게 오래됐어요. 방문 전에 확인해 주세요.',
}

it('확인할 점을 쓰되 영업시간 안내와 출처는 쓰지 않는다', () => {
  const check = { reasons: [hours, zone, stale], badges: ['시간 미확인', '구역 미확인'] }
  const wrapper = mount(PlaceInfo, { props: { place, check } })
  const text = wrapper.text()
  for (const reason of [zone, stale]) expect(text).toContain(reason.text)
  expect(text).not.toContain('영업시간')
  expect(text).not.toContain('미확인')
  expect(text).not.toMatch(/한국문화정보원|자료 작성|2022-11-30/)
})

it('확인할 점이 없으면 구역만 쓴다', () => {
  const wrapper = mount(PlaceInfo, {
    props: { place: { ...place, area: 'indoor' }, check: { reasons: [], badges: [] } },
  })
  expect(wrapper.get('.reason').text()).toBe('실내')
})

it('같은 이유는 몇 번째에 있어도 같은 글씨로 쓴다', () => {
  const look = (reasons) => {
    const wrapper = mount(PlaceInfo, { props: { place, check: { reasons, badges: [] } } })
    return wrapper
      .findAll('.reason, .reason *')
      .filter((node) => node.text().includes(stale.text))
      .at(-1)
      .classes()
  }
  expect(look([zone, stale])).toEqual(look([stale]))
})
