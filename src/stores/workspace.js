import { computed, ref } from 'vue'
import { FITNESS_SELECTIONS_KEY, loadFitnessSelections, resetFitnessModule, saveFitnessSelections, selectFitnessExercise } from '../data/fitness-options-core.mjs'
import {
  WORKSPACE_VERSION,
  addExampleConditions,
  createBlankWorkspace,
  currentCompletionIds,
  loadWorkspace,
  localDateKey,
  normalizeWorkspace,
  saveWorkspace,
  withExerciseCompletion,
} from './workspace-core.mjs'

const selectedConditionIds = ref([])
const selectedSplitId = ref('')
const selectedSportTrackId = ref('')
const completionByDate = ref({})
const completedExerciseIds = ref([])
const activeDateKey = ref('')
const ready = ref(false)
const fitnessSelections = ref({})
let configuredFitnessTracks = []

const storage = {
  getItem(key) {
    return uni.getStorageSync(key)
  },
  setItem(key, value) {
    uni.setStorageSync(key, value)
  },
}

function snapshot() {
  const dateKey = activeDateKey.value || localDateKey()
  const datedCompletion = { ...completionByDate.value }
  if (completedExerciseIds.value.length) datedCompletion[dateKey] = [...completedExerciseIds.value]
  else delete datedCompletion[dateKey]
  return normalizeWorkspace({
    version: WORKSPACE_VERSION,
    selectedConditionIds: [...selectedConditionIds.value],
    selectedSplitId: selectedSplitId.value,
    selectedSportTrackId: selectedSportTrackId.value,
    completionByDate: datedCompletion,
  })
}

function applyWorkspace(workspace, dateKey = localDateKey()) {
  const normalized = normalizeWorkspace(workspace)
  selectedConditionIds.value = normalized.selectedConditionIds
  selectedSplitId.value = normalized.selectedSplitId
  selectedSportTrackId.value = normalized.selectedSportTrackId
  completionByDate.value = normalized.completionByDate
  activeDateKey.value = dateKey
  completedExerciseIds.value = currentCompletionIds(normalized, dateKey)
}

function persist() {
  const saved = saveWorkspace(storage, snapshot())
  completionByDate.value = saved.completionByDate
}

function initWorkspace() {
  if (ready.value) return
  const dateKey = localDateKey()
  applyWorkspace(loadWorkspace(storage, dateKey), dateKey)
  ready.value = true
}

function syncCurrentDate(dateKey = localDateKey()) {
  initWorkspace()
  if (dateKey === activeDateKey.value) return
  const saved = saveWorkspace(storage, snapshot())
  applyWorkspace(saved, dateKey)
}

function toggleCondition(id) {
  syncCurrentDate()
  selectedConditionIds.value = selectedConditionIds.value.includes(id)
    ? selectedConditionIds.value.filter((item) => item !== id)
    : [...selectedConditionIds.value, id]
  persist()
}

function toggleExercise(id, completed) {
  syncCurrentDate()
  const updated = withExerciseCompletion(snapshot(), id, completed, activeDateKey.value)
  applyWorkspace(updated, activeDateKey.value)
  persist()
}

function setSelectedSplit(id) {
  syncCurrentDate()
  if (!id || selectedSplitId.value === id) return
  selectedSplitId.value = id
  persist()
}

function setSelectedSportTrack(id) {
  syncCurrentDate()
  const next = typeof id === 'string' ? id : ''
  if (selectedSportTrackId.value === next) return
  selectedSportTrackId.value = next
  persist()
}

function loadExample() {
  syncCurrentDate()
  applyWorkspace(addExampleConditions(snapshot()), activeDateKey.value)
  persist()
}

function clearWorkspace() {
  const dateKey = localDateKey()
  applyWorkspace(createBlankWorkspace(), dateKey)
  ready.value = true
  persist()
  fitnessSelections.value = {}
  storage.setItem(FITNESS_SELECTIONS_KEY, JSON.stringify({ version: 1, selections: {} }))
}

function configureFitnessOptions(tracks) {
  configuredFitnessTracks = tracks
  fitnessSelections.value = loadFitnessSelections(storage, tracks)
}

function chooseFitnessExercise(moduleId, slotId, exerciseId) {
  initWorkspace()
  fitnessSelections.value = saveFitnessSelections(storage, selectFitnessExercise(fitnessSelections.value, configuredFitnessTracks, moduleId, slotId, exerciseId), configuredFitnessTracks)
}

function restoreFitnessModule(moduleId) {
  initWorkspace()
  fitnessSelections.value = saveFitnessSelections(storage, resetFitnessModule(fitnessSelections.value, configuredFitnessTracks, moduleId), configuredFitnessTracks)
}

export function useWorkspace() {
  syncCurrentDate()
  return {
    selectedConditionIds,
    selectedSplitId,
    selectedSportTrackId,
    completionByDate,
    completedExerciseIds,
    activeDateKey,
    fitnessSelections,
    configureFitnessOptions,
    selectedSet: computed(() => new Set(selectedConditionIds.value)),
    completedSet: computed(() => new Set(completedExerciseIds.value)),
    toggleCondition,
    toggleExercise,
    setSelectedSplit,
    setSelectedSportTrack,
    loadExample,
    clearWorkspace,
    chooseFitnessExercise,
    restoreFitnessModule,
    syncCurrentDate,
  }
}
