import tourismPhotos from '@/data/placePhotos.json'

/** 장소에 쓸 수 있는 사진. 팀이 모은 사진을 먼저 쓰고 그다음 관광공사 사진을 쓴다. */
export function photosOf(place, small = false) {
  const photos = (place.photo_urls ?? []).map((url) => ({ url }))
  const tourism = tourismPhotos[place.id]
  if (tourism?.name === place.name) photos.push({ url: small ? tourism.thumb : tourism.src })
  return photos
}
