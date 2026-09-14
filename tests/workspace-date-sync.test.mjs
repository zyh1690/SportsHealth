import assert from 'node:assert/strict'
import test from 'node:test'
import { WORKSPACE_KEY, localDateKey } from '../src/stores/workspace-core.mjs'
import { useWorkspace } from '../src/stores/workspace.js'

test('crossing a local day keeps previous completion on its date and loads the new day', () => {
  const values = new Map()
  globalThis.uni = {
    getStorageSync: (key) => values.get(key),
    setStorageSync: (key, value) => values.set(key, value),
  }

  const workspace = useWorkspace()
  const previousDay = localDateKey(new Date(Date.now() - 86400000))
  const currentDay = localDateKey()
  workspace.syncCurrentDate(previousDay)
  workspace.completedExerciseIds.value = ['ex-previous-day']

  workspace.syncCurrentDate(currentDay)

  assert.equal(workspace.activeDateKey.value, currentDay)
  assert.deepEqual(workspace.completedExerciseIds.value, [])
  assert.deepEqual(values.get(WORKSPACE_KEY).completionByDate[previousDay], ['ex-previous-day'])
  assert.equal(values.get(WORKSPACE_KEY).completionByDate[currentDay], undefined)

  delete globalThis.uni
})
