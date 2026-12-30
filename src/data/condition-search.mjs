function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g, '')
}

export function filterConditions(conditions, regionMap, query) {
  const keyword = normalize(query || '')
  if (!keyword) return []
  return conditions.filter((item) => [
    item.name, ...item.aliases, ...(item.tags || []), item.symptoms,
    ...item.regions.map((id) => regionMap[id]?.name),
  ].some((term) => term && normalize(term).includes(keyword)))
}
