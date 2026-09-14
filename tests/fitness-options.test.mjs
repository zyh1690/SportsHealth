import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fitnessModuleSlots, loadFitnessSelections, normalizeFitnessSelections, resetFitnessModule, saveFitnessSelections, selectFitnessExercise, FITNESS_SELECTIONS_KEY } from '../src/data/fitness-options-core.mjs'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const programs = read('../content/functional-programs.json')
const options = read('../content/fitness-performance-options.json')
const tracks = programs.tracks.map((track) => track.id === 'fitness' ? { ...track, modules: track.modules.map((module) => ({ ...module, alternatives: options.alternatives[module.id] })) } : track)
const modules = tracks.find((track) => track.id === 'fitness').modules
const exerciseMap = new Map(options.exercises.map((exercise) => [exercise.id, exercise]))
const getExercise = (id) => exerciseMap.get(id) || { id, name: id }

test('each module starts with five defaults and replaces one slot without growing plan', () => {
  const module = modules[0]
  const defaults = fitnessModuleSlots(module, {}, getExercise)
  assert.equal(defaults.length, 5)
  assert.deepEqual(defaults.map((slot) => slot.exerciseId), module.exercises.map((slot) => slot.exerciseId))
  const selected = selectFitnessExercise({}, tracks, module.id, 'ex-kettlebell-swing', 'ex-med-ball-scoop-toss')
  const slots = fitnessModuleSlots(module, selected, getExercise)
  assert.equal(slots.length, 5)
  assert.equal(slots[0].exerciseId, 'ex-med-ball-scoop-toss')
  assert.deepEqual(slots.slice(1).map((slot) => slot.exerciseId), defaults.slice(1).map((slot) => slot.exerciseId))
  assert.deepEqual(resetFitnessModule(selected, tracks, module.id), {})
})

test('invalid cross-slot choices are ignored and stale saved IDs fall back to defaults', () => {
  const selected = selectFitnessExercise({}, tracks, 'fitness-power', 'ex-kettlebell-swing', 'ex-lateral-lunge')
  assert.deepEqual(selected, {})
  const normalized = normalizeFitnessSelections({ 'fitness-power': { 'ex-kettlebell-swing': 'ex-missing', 'ex-med-ball-slam': 'ex-med-ball-chest-pass' } }, tracks)
  assert.deepEqual(normalized, { 'fitness-power': { 'ex-med-ball-slam': 'ex-med-ball-chest-pass' } })
})

test('versioned storage restores independent module choices and discards corrupt data', () => {
  const map = new Map()
  const storage = { getItem: (key) => map.get(key), setItem: (key, value) => map.set(key, value) }
  let selected = selectFitnessExercise({}, tracks, 'fitness-power', 'ex-box-jump', 'ex-squat-jump-stick')
  selected = selectFitnessExercise(selected, tracks, 'fitness-loaded', 'ex-bear-crawl', 'ex-lateral-bear-crawl')
  saveFitnessSelections(storage, selected, tracks)
  assert.ok(map.get(FITNESS_SELECTIONS_KEY).includes('"version":1'))
  assert.deepEqual(loadFitnessSelections(storage, tracks), selected)
  assert.deepEqual(resetFitnessModule(selected, tracks, 'fitness-power'), { 'fitness-loaded': { 'ex-bear-crawl': 'ex-lateral-bear-crawl' } })
  map.set(FITNESS_SELECTIONS_KEY, '{broken')
  assert.deepEqual(loadFitnessSelections(storage, tracks), {})
})
