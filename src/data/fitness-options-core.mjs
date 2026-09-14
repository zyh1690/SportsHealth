export const FITNESS_SELECTIONS_KEY = 'sportshealth:fitness-selections:v1'

function fitnessModules(tracks) {
  return tracks.find((track) => track.id === 'fitness')?.modules || []
}

export function normalizeFitnessSelections(raw, tracks) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const selections = {}
  for (const module of fitnessModules(tracks)) {
    const moduleSource = source[module.id]
    if (!moduleSource || typeof moduleSource !== 'object' || Array.isArray(moduleSource)) continue
    const valid = {}
    for (const slot of module.exercises) {
      const selectedId = moduleSource[slot.exerciseId]
      if ((module.alternatives || []).some((option) => option.replaces === slot.exerciseId && option.exerciseId === selectedId)) {
        valid[slot.exerciseId] = selectedId
      }
    }
    if (Object.keys(valid).length) selections[module.id] = valid
  }
  return selections
}

export function selectFitnessExercise(current, tracks, moduleId, slotId, exerciseId) {
  const module = fitnessModules(tracks).find((item) => item.id === moduleId)
  if (!module?.exercises.some((item) => item.exerciseId === slotId)) return normalizeFitnessSelections(current, tracks)
  const valid = exerciseId === slotId || (module.alternatives || []).some((item) => item.replaces === slotId && item.exerciseId === exerciseId)
  if (!valid) return normalizeFitnessSelections(current, tracks)
  const next = normalizeFitnessSelections(current, tracks)
  if (exerciseId === slotId) {
    const moduleSelections = { ...(next[moduleId] || {}) }
    delete moduleSelections[slotId]
    if (Object.keys(moduleSelections).length) next[moduleId] = moduleSelections
    else delete next[moduleId]
  } else next[moduleId] = { ...(next[moduleId] || {}), [slotId]: exerciseId }
  return next
}

export function resetFitnessModule(current, tracks, moduleId) {
  const next = normalizeFitnessSelections(current, tracks)
  delete next[moduleId]
  return next
}

export function fitnessModuleSlots(module, selections, getExercise) {
  return (module?.exercises || []).map((slot) => {
    const selectedId = selections?.[module.id]?.[slot.exerciseId] || slot.exerciseId
    const alternative = (module.alternatives || []).find((item) => item.replaces === slot.exerciseId && item.exerciseId === selectedId)
    return {
      ...slot,
      slotId: slot.exerciseId,
      exerciseId: selectedId,
      purpose: alternative?.purpose || slot.purpose,
      exercise: getExercise(selectedId),
      alternatives: (module.alternatives || []).filter((item) => item.replaces === slot.exerciseId),
    }
  }).filter((item) => item.exercise)
}

export function loadFitnessSelections(storage, tracks) {
  try {
    const raw = storage.getItem(FITNESS_SELECTIONS_KEY)
    const parsed = typeof raw === 'string' ? JSON.parse(raw || '{}') : raw
    return normalizeFitnessSelections(parsed?.version === 1 ? parsed.selections : {}, tracks)
  } catch { return {} }
}

export function saveFitnessSelections(storage, selections, tracks) {
  const normalized = normalizeFitnessSelections(selections, tracks)
  storage.setItem(FITNESS_SELECTIONS_KEY, JSON.stringify({ version: 1, selections: normalized }))
  return normalized
}
