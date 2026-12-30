import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Ray, Vector3 } from 'three'
import { assemble } from '../src/data/atlas/renderer.mjs'
import { unpackAtlas, relatedTo, partName, hitRegion, isBone, kindLabels } from '../src/data/atlas/model.mjs'
import { landmarks, directions, nearestDirection, labelIds, regionGroups } from '../src/data/atlas/regions.mjs'
import { translatedName } from '../scripts/atlas-terms.mjs'

const source = file => readFileSync(new URL('../' + file, import.meta.url))
const json = file => JSON.parse(source('content/' + file + '.json'))[file]
const bytes = gunzipSync(source('src/static/body/atlas-v1.bin'))
const parts = unpackAtlas(bytes)
const regions = json('regions')
const byId = new Map(parts.map(p => [p.id, p]))

test('the shipped atlas can be unpacked, indexed, and linked back to the source catalog', () => {
  assert.equal(byId.size, 611)
  assert.equal(byId.size, parts.length)
  assert.equal(new Set(parts.map(p => p.fma)).size, 594)
  for (const p of parts) {
    assert.ok(p.count > 0 && p.indices > 0 && p.indices % 3 === 0)
    assert.equal(p.xyz.length, p.normal.length)
    assert.ok(p.faces.every(i => i < p.count), p.id)
    assert.ok(kindLabels[p.kind], p.id)
    assert.equal(p.title, translatedName(p.name))
    assert.match(p.title, /[\u4e00-\u9fff]/u)
    assert.doesNotMatch(p.title, /undefined/)
    assert.match(p.fma, /^FMA\d+$/)
    if (p.region) assert.ok(landmarks[p.region], p.region)
    else assert.ok(isBone(p), p.name)
    if (p.side) {
      const x = p.xyz.filter((_,i) => i % 3 === 0)
      const midpoint = Math.min(...x) + Math.max(...x)
      assert.equal(midpoint < 0 ? 'R' : 'L', p.side, p.name)
      const side = landmarks[p.region]?.side
      if (side) assert.equal(side, p.side === 'L' ? 'left' : 'right', p.name)
    }
  }
  for (const m of json('muscles').filter(m => m.regionId)) {
    assert.equal(byId.get(m.id)?.fma, m.fma, m.name)
  }
  assert.throws(() => unpackAtlas(new Uint8Array(100)), /Invalid/)
  assert.throws(() => unpackAtlas(bytes.subarray(0, -4)))
})

test('the directory, model and problem library cover the same 26 regions', () => {
  const ids = regions.map(r => r.id).sort()
  assert.deepEqual(Object.keys(landmarks).sort(), ids)
  const groupKeys = regionGroups.flatMap(g => g.keys)
  assert.equal(new Set(groupKeys).size, groupKeys.length)
  const conditions = json('conditions')
  for (const mark of Object.values(landmarks)) {
    assert.ok(groupKeys.includes(mark.group))
    assert.ok(parts.some(p => relatedTo(p, mark.id)), mark.id)
    assert.ok(conditions.some(c => c.regions.includes(mark.id)), mark.id)
    for (const [i,dir] of directions.entries()) {
      assert.equal(nearestDirection(dir.angle - 720), i)
      const labels = labelIds(i, mark)
      assert.equal(labels[0], mark.id)
      assert.equal(labels.length, new Set(labels).size)
      assert.ok(labels.every(id => landmarks[id]))
    }
  }
})

test('cross-joint links follow the picked end of the bone and keep its side', () => {
  const rightFemur = byId.get('FJ3365')
  assert.equal(hitRegion(rightFemur, .88), 'region-hip-right')
  assert.equal(hitRegion(rightFemur, .45), 'region-knee-right')
  const leftTibia = parts.find(p => partName(p) === '左胫骨')
  assert.equal(hitRegion(leftTibia, .1), 'region-ankle-left')
  assert.equal(hitRegion(leftTibia, .44), 'region-knee-left')
  assert.equal(hitRegion(leftTibia, .3), 'region-calf-left')
  assert.ok(relatedTo(leftTibia, 'region-knee-left'))
  assert.ok(!relatedTo(leftTibia, 'region-knee-right'))
  for (const title of ['右胫骨前肌','左腓骨长肌','右肩胛下肌','左肩胛提肌']) {
    assert.equal(parts.find(p => partName(p) === title)?.kind, 'muscle')
  }
})

test('actual mesh picking respects muscle, bone, transparency, hiding, and isolation', () => {
  const meshes = unpackAtlas(bytes)
  const { model, paint, intersect } = assemble(meshes)
  model.updateMatrixWorld()
  const pick = (x,y,back = false) => {
    const origin = model.localToWorld(new Vector3(x,y,back ? -2 : 2))
    return intersect(new Ray(origin, new Vector3(0,0,back ? 1 : -1)))
  }
  const current = { layer: 'muscle', regionId: 'region-shoulder-right' }
  paint(current)
  const shoulder = pick(-.197, 1.384)
  assert.equal(shoulder.region, 'region-shoulder-right')
  assert.match(partName(shoulder.part), /^右三角肌/)
  assert.equal(shoulder.pin.length, 3)
  assert.equal(pick(.197, 1.384).region, 'region-shoulder-left')
  assert.equal(pick(.09,.87,true).region, 'region-glute-left')
  paint({ ...current, hidden: new Set([shoulder.part.id]) })
  assert.notEqual(pick(-.197, 1.384)?.part.id, shoulder.part.id)
  for (const layer of ['bone', 'xray']) {
    paint({ ...current, layer })
    assert.equal(partName(pick(.08,.458).part), '左髌骨')
    assert.equal(partName(pick(-.08,.458).part), '右髌骨')
  }
  paint({ ...current, partId: 'FJ3275', isolate: true })
  assert.equal(partName(pick(.08,.458).part), '左髌骨')
  assert.equal(pick(-.08,.458), undefined)
  assert.equal(pick(.197, 1.384), undefined)
  for (const region of regions) {
    paint({ layer: 'muscle', regionId: region.id, isolate: true })
    assert.ok(model.geometry.drawRange.count > 0, region.name)
  }
})
