import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { trainingDayExerciseGroups } from '../src/data/training-core.mjs'
import { filterConditions } from '../src/data/condition-search.mjs'
import { collectSelectedRelationshipEdges, groupRelationshipGraph } from '../src/data/graph-core.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const conditions = readJson('content/conditions.json').conditions
const rehabilitationExercises = readJson('content/exercises.json').exercises
const performanceExercises = readJson('content/performance-exercises.json').exercises
const fitnessOptions = readJson('content/fitness-performance-options.json')
const exercises = [...rehabilitationExercises, ...performanceExercises, ...fitnessOptions.exercises]
const rehabilitationGuidance = readJson('content/exercise-guidance.json').guidance
const performanceGuidance = readJson('content/performance-guidance.json').guidance
const guidance = [...rehabilitationGuidance, ...performanceGuidance, ...fitnessOptions.exercises]
const regions = readJson('content/regions.json').regions
const videos = readJson('content/videos.json').videos
const trainingSplits = readJson('content/training-splits.json')
const functionalPrograms = readJson('content/functional-programs.json')

const ids = (items) => new Set(items.map((item) => item.id))

test('all 68 exercises have complete guidance and a matching project-owned image', () => {
  assert.equal(rehabilitationExercises.length, 26)
  assert.equal(performanceExercises.length, 22)
  assert.equal(fitnessOptions.exercises.length, 20)
  assert.equal(exercises.length, 68)
  assert.equal(ids(exercises).size, exercises.length, 'exercise IDs must remain unique across all catalogs')
  assert.equal(new Set(exercises.map((item) => item.name)).size, exercises.length, 'exercise names must remain distinct across all catalogs')
  assert.equal(guidance.length, exercises.length)
  assert.deepEqual([...ids(guidance)].sort(), [...ids(exercises)].sort())
  guidance.forEach((item) => {
    for (const field of ['image', 'imageAlt', 'purpose', 'dosage', 'side', 'regression', 'progression']) {
      assert.ok(item[field], `${item.id} is missing ${field}`)
    }
    for (const field of ['setup', 'stopConditions', 'references']) {
      assert.ok(Array.isArray(item[field]) && item[field].length > 0, `${item.id} is missing ${field}`)
    }
    assert.equal(item.image.split('.')[0], 'static/exercises/' + item.id)
    const file = resolve(root, 'src', item.image)
    assert.ok(existsSync(file), `${item.id} image is missing: ${item.image}`)
    const bytes = readFileSync(file)
    if (item.image.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
    } else {
      assert.equal(bytes.readUInt16BE(0), 0xffd8)
      assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9)
    }
    item.references.forEach((source) => assert.doesNotThrow(() => new URL(source.url)))
  })
})

test('all body regions open at least one complete condition and all media references resolve', () => {
  assert.equal(ids(conditions).size, 27)
  assert.equal(ids(regions).size, 26)
  assert.deepEqual(new Set(conditions.flatMap((c) => c.regions)), ids(regions))
  for (const region of regions) {
    assert.ok(region.hotspot.front || region.hotspot.back, region.id)
    for (const point of Object.values(region.hotspot)) {
      assert.ok(point.x > 0 && point.x < 1 && point.y > 0 && point.y < 1, region.id)
    }
  }
  for (const c of conditions) {
    assert.ok(c.selfTest?.exists && c.selfTest.steps.length, c.id)
    for (const key of ['description', 'symptoms', 'regions', 'redFlags', 'differentialNotes', 'managementGuidance', 'references', 'rehabExercises', 'prevention']) {
      assert.ok(c[key]?.length, c.id + ' missing ' + key)
    }
  }
  const videoIds = ids(videos)
  for (const id of [...conditions.flatMap(c => c.selfTest.video), ...exercises.flatMap(e => e.videos || [])]) {
    assert.ok(videoIds.has(id), id)
  }
})

test('body search handles regions, symptoms, aliases and pinyin without tones', () => {
  const regionMap = Object.fromEntries(regions.map(r => [r.id, r]))
  const match = term => ids(filterConditions(conditions, regionMap, term))
  for (const term of ['鹅足', '膝内侧', 'e zu hua nang yan']) assert.ok(match(term).has('cond-pes-anserine'))
  for (const term of ['网球肘', '右肘', 'TENNIS elbow', 'wangqiuzhou']) assert.ok(match(term).has('cond-lateral-elbow'))
  for (const term of ['胫骨', 'MTSS', '右小腿']) assert.ok(match(term).has('cond-shin-pain'))
  assert.ok(match('足踝').has('cond-achilles'))
  assert.ok(match(conditions[0].symptoms).has(conditions[0].id))
  assert.equal(match('  ').size, 0)
})

test('muscle navigation respects the named side and the posterior leg regions', () => {
  const { muscles, count } = readJson('content/muscles.json')
  const regionIds = ids(regions)
  assert.equal(ids(muscles).size, count)
  for (const m of muscles) {
    if (/ventricle|^(Left|Right) (inferior|superior) oblique$/i.test(m.name)) assert.equal(m.regionId, null)
    if (!m.regionId) continue
    assert.ok(regionIds.has(m.regionId), m.name)
    if (/\bleft\b/i.test(m.name)) assert.equal(m.side, 'L', m.name)
    if (/\bright\b/i.test(m.name)) assert.equal(m.side, 'R', m.name)
    if (m.regionId.endsWith('-right')) assert.equal(m.side, 'R', m.name)
    if (m.regionId.endsWith('-left')) assert.equal(m.side, 'L', m.name)
    if (/biceps femoris|semimembranosus|semitendinosus/i.test(m.name)) assert.match(m.regionId, /^region-thigh-/)
    if (/gastrocnemius|soleus/i.test(m.name)) assert.match(m.regionId, /^region-calf-/)
  }
})

test('site icons resolve relative to the Pages subdirectory and raster sizes match the declarations', () => {
  const html = readFileSync(resolve(root, 'index.html'), 'utf8')
  for (const [file, size] of [['favicon.png', 32], ['apple-touch-icon.png', 180], ['sportshealth.svg', 0]]) {
    assert.ok(html.includes('href="./static/' + file + '"'))
    const bytes = readFileSync(resolve(root, 'src/static', file))
    if (size) {
      assert.equal(bytes.readUInt32BE(16), size)
      assert.equal(bytes.readUInt32BE(20), size)
    } else assert.ok(bytes.toString().includes('<svg'))
  }
})

test('the full graph has no duplicate or isolated entries, and each preview forms a connected subgraph', () => {
  const selected = [...ids(conditions)]
  const edges = collectSelectedRelationshipEdges(conditions, selected)
  assert.equal(edges.length, 47)
  assert.equal(edges.length, conditions.reduce((n, c) => n + c.upstreamCauses.length + c.downstreamSymptoms.length, 0))
  assert.ok(edges.every(e => e.note && e.from !== e.to))
  assert.deepEqual(groupRelationshipGraph(selected, edges).unlinkedIds, [])
  const { scenarios } = readJson('content/chain-scenarios.json')
  assert.equal(new Set(scenarios.map(s => s.name)).size, 6)
  for (const { conditionIds, observation } of scenarios) {
    assert.ok(observation && conditionIds.length >= 3)
    assert.equal(new Set(conditionIds).size, conditionIds.length)
    const subset = collectSelectedRelationshipEdges(conditions, conditionIds)
    const { groups, unlinkedIds } = groupRelationshipGraph(conditionIds, subset)
    assert.equal(groups.length, 1)
    assert.deepEqual(unlinkedIds, [])
    assert.deepEqual(groups[0].nodeIds, conditionIds)
    assert.deepEqual(collectSelectedRelationshipEdges(conditions, [conditionIds[0]]), [])
  }
})

test('coach reading uses existing exercise IDs and does not schedule the three new machine exercises', () => {
  const { items } = readJson('content/strength-picks.json')
  const exerciseIds = ids(exercises)
  assert.equal(new Set(items.map(i => i.exerciseId)).size, 5)
  for (const item of items) {
    assert.ok(exerciseIds.has(item.exerciseId) && item.focus && item.reason && item.aliases.length && item.sources.length)
    item.sources.forEach(s => assert.ok(s.name && new URL(s.url).protocol === 'https:'))
  }
  const autoIds = new Set([...trainingSplits.splits.flatMap(s => s.days.flatMap(day => day.supportExerciseIds || [])),
    ...conditions.flatMap(c => [...c.rehabExercises, ...c.prevention])])
  for (const id of ['ex-seated-cable-row', 'ex-lat-pulldown', 'ex-leg-extension']) {
    assert.ok(items.some(i => i.exerciseId === id) && !autoIds.has(id))
  }
})

test('an injury requiring staged return does not automatically add exercises to the day', () => {
  const manual = conditions.filter(c => c.manualExerciseSelection).map(c => c.id)
  assert.ok(manual.includes('cond-shin-pain') && manual.includes('cond-chest-tightness'))
  const day = { focus: '全身', supportExerciseIds: ['ex-cat-cow'] }
  const plan = trainingDayExerciseGroups({ conditions, selectedConditionIds: manual, day })
  assert.deepEqual(plan.allIds, day.supportExerciseIds)
  const selectedConditionIds = [...manual, 'cond-lateral-elbow']
  assert.deepEqual(trainingDayExerciseGroups({ conditions, selectedConditionIds, day }).personalRehabIds, ['ex-wrist-extension'])
})

test('five split templates resolve every support action and keep chest legs back as default', () => {
  const exerciseIds = ids(exercises)
  assert.equal(trainingSplits.defaultId, 'split-chest-legs-back')
  assert.equal(trainingSplits.splits.length, 5)
  assert.deepEqual(new Set(trainingSplits.splits.map((split) => split.id)).size, 5)
  trainingSplits.splits.forEach((split) => {
    assert.ok(split.name && split.audience && split.frequency && split.summary)
    assert.ok(Array.isArray(split.advantages) && split.advantages.length)
    assert.ok(Array.isArray(split.tradeoffs) && split.tradeoffs.length)
    assert.ok(split.recovery)
    assert.equal(split.days.length, 7)
    assert.deepEqual([...split.days.map((day) => day.weekday)].sort(), [0, 1, 2, 3, 4, 5, 6])
    split.days.forEach((day) => (day.supportExerciseIds || []).forEach((id) => {
      assert.ok(exerciseIds.has(id), `${split.id} references missing support action ${id}`)
    }))
  })
})

test('Thursday chest B keeps the example lower-chain concerns out of Today', () => {
  const split = trainingSplits.splits.find((item) => item.id === trainingSplits.defaultId)
  const day = split.days.find((item) => item.weekday === 4)
  const selectedConditionIds = [
    'cond-ankle-dorsiflex-right',
    'cond-pelvic-rotation',
    'cond-thoracic-shift-right',
    'cond-scapular-weakness-right',
    'cond-humeral-anterior-glide',
  ]
  const result = trainingDayExerciseGroups({ conditions, selectedConditionIds, day })
  assert.deepEqual(result.preparationIds, ['ex-cat-cow', 'ex-ytw', 'ex-band-external-rotation'])
  assert.equal(result.personalRehabIds.length, 3)
  const lowerChainIds = new Set([
    'ex-knee-to-wall', 'ex-calf-foamroll', 'ex-dead-bug',
    'ex-clamshell', 'ex-bird-dog', 'ex-side-lying-abduction',
  ])
  result.allIds.forEach((id) => assert.ok(!lowerChainIds.has(id), `chest day leaked lower-chain action ${id}`))
})

test('sport tracks contain resolved purpose-led modules and the confirmed 22 performance actions', () => {
  const confirmedIds = new Set([
    'ex-calf-raise', 'ex-soleus-raise', 'ex-step-down', 'ex-runner-lunge-balance',
    'ex-farmer-carry', 'ex-front-rack-carry', 'ex-bear-crawl', 'ex-walking-lunge', 'ex-sled-push-rehearsal', 'ex-wall-ball-rehearsal',
    'ex-kettlebell-swing', 'ex-turkish-get-up', 'ex-landmine-rotation', 'ex-med-ball-rotational-throw', 'ex-med-ball-slam', 'ex-box-jump',
    'ex-broad-jump-stick', 'ex-lateral-bound', 'ex-cossack-squat', 'ex-front-rack-reverse-lunge', 'ex-suitcase-carry', 'ex-copenhagen-plank',
  ])
  assert.deepEqual(ids(performanceExercises), confirmedIds)
  assert.deepEqual(functionalPrograms.tracks.map((track) => track.id), ['running', 'hyrox', 'fitness'])
  const exerciseIds = ids(exercises)
  functionalPrograms.tracks.forEach((track) => {
    assert.equal(track.modules.length, 3)
    track.modules.forEach((module) => {
      assert.ok(module.name && module.purpose && module.duration && module.frequency && module.placement)
      assert.ok(module.exercises.length)
      module.exercises.forEach((item) => {
        assert.ok(exerciseIds.has(item.exerciseId), `${track.id}/${module.id} references missing ${item.exerciseId}`)
        assert.ok(item.purpose, `${track.id}/${module.id}/${item.exerciseId} is missing purpose`)
      })
    })
  })
  const fitness = functionalPrograms.tracks.find((track) => track.id === 'fitness')
  assert.deepEqual(fitness.modules.filter((module) => module.priority === 'primary').map((module) => module.code), ['A', 'C'])
  assert.deepEqual(fitness.modules.filter((module) => module.priority === 'optional').map((module) => module.code), ['B'])
  const forbiddenWarmups = new Set(['ex-90-90-hip-switch', 'ex-shoulder-cars', 'ex-hip-cars'])
  fitness.modules.flatMap((module) => module.exercises).forEach((item) => assert.ok(!forbiddenWarmups.has(item.exerciseId)))
  assert.deepEqual(fitness.modules.map((module) => fitnessOptions.alternatives[module.id]?.length), [8, 8, 4])
  const optionIds = fitness.modules.flatMap((module) => {
    const defaults = new Set(module.exercises.map((item) => item.exerciseId))
    return fitnessOptions.alternatives[module.id].map((option) => {
      assert.ok(defaults.has(option.replaces), `${module.id}: invalid default slot ${option.replaces}`)
      assert.ok(exerciseIds.has(option.exerciseId), `${module.id}: unknown alternative ${option.exerciseId}`)
      assert.ok(option.purpose)
      assert.ok(!forbiddenWarmups.has(option.exerciseId))
      return option.exerciseId
    })
  })
  assert.equal(new Set(optionIds).size, 20)
  assert.deepEqual(new Set(optionIds), ids(fitnessOptions.exercises))
})

test('pes anserine guidance is searchable by confirmed common terms', () => {
  const condition = conditions.find((item) => item.id === 'cond-pes-anserine')
  assert.ok(condition)
  const searchable = [condition.name, ...(condition.aliases || []), ...(condition.tags || [])].join(' ')
  ;['鹅足', '鹅足滑囊炎', '膝内侧'].forEach((term) => assert.ok(searchable.includes(term)))
  assert.ok(condition.redFlags.length)
  assert.ok(condition.differentialNotes.length)
  assert.ok(condition.managementGuidance.length)
})

test('condition, region, exercise, and relationship references resolve', () => {
  const conditionIds = ids(conditions)
  const exerciseIds = ids(exercises)
  const regionIds = ids(regions)
  conditions.forEach((condition) => {
    condition.regions.forEach((id) => assert.ok(regionIds.has(id), `${condition.id} references missing region ${id}`))
    ;(condition.references || []).forEach((source) => {
      assert.ok(source.name, `${condition.id} condition source is missing a name`)
      assert.doesNotThrow(() => new URL(source.url), `${condition.id} condition source has an invalid URL`)
    })
    ;[...(condition.rehabExercises || []), ...(condition.prevention || [])].forEach((id) => assert.ok(exerciseIds.has(id), `${condition.id} references missing exercise ${id}`))
    ;[...(condition.upstreamCauses || []), ...(condition.downstreamSymptoms || [])].forEach((link) => {
      assert.ok(conditionIds.has(link.conditionId), `${condition.id} references missing condition ${link.conditionId}`)
      assert.ok(['personal-observation', 'source-supported', 'needs-validation'].includes(link.status), `${condition.id} has invalid relationship status`)
      if (link.status === 'source-supported' || link.reference) {
        assert.ok(link.reference?.name, `${condition.id} source-supported relationship is missing a source name`)
        assert.doesNotThrow(() => new URL(link.reference.url), `${condition.id} source-supported relationship has an invalid source URL`)
      }
    })
  })
})

test('unverified videos remain marked unavailable to interactive cards', () => {
  assert.ok(videos.some((video) => !video.verified), 'fixture should include unverified media')
  videos.forEach((video) => assert.equal(typeof video.verified, 'boolean'))
})
