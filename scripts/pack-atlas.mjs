/**
 * Repack a pinned BodyParts3D / Human Atlas export, without fetching at runtime.
 * See design/atlas.md for the input files, coordinate system and attribution.
 */
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { translatedName } from './atlas-terms.mjs'

const source = process.argv[2]
if (!source) throw new Error('Usage: node scripts/pack-atlas.mjs PATH_TO_MODELS')
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const atlas = read(join(source, 'atlas.json'))
const muscles = new Map(read('content/muscles.json').muscles.map(m => [m.id, m]))
const validRegions = new Set(read('content/regions.json').regions.map(r => r.id))
const chunks = new Map()

function classify(p) {
  const m = muscles.get(p.id)
  const n = p.name.toLowerCase()
  const side = n.includes('left') ? '-left' : '-right'
  const limb = key => 'region-' + key + side
  if (m?.regionId) {
    if (/rectus femoris|vastus/.test(n)) return ['muscle', limb('knee')]
    if (n === 'spinalis') return ['muscle', 'region-neck']
    return ['muscle', m.regionId]
  }
  // The upstream system tag also covers structures whose names mention a bone.
  if (/fibularis|tibialis/.test(n)) return ['muscle', limb('calf')]
  if (n.includes('subscapularis')) return ['muscle', limb('shoulder')]
  if (n.includes('levator scapulae')) return ['muscle', limb('scapula')]
  if (n.includes('tensor fasciae latae')) return ['muscle', limb('hip')]
  if (/calcaneal tendon|long plantar ligament/.test(n)) return ['tendon', limb('ankle')]
  if (n.includes('iliotibial tract')) return ['tendon', limb('knee')]
  if (n.includes('interosseous membrane')) return ['tendon', limb(n.includes('leg') ? 'calf' : 'wrist')]
  if (n === 'linea alba') return ['tendon', 'region-abdomen']
  if (p.system !== 'skeletal') return
  if (n.includes('tooth')) return ['bone', null]
  if (p.chunk < 11) return
  if (/intervertebral|vertebra|^atlas$|^axis$/.test(n)) {
    const region = /axis|atlas|cervical/.test(n) ? 'neck' : n.includes('lumbar') ? 'lumbar' : 'thoracic-spine'
    return [n.includes('disk') ? 'cartilage' : 'bone', 'region-' + region]
  }
  if (/hyoid/.test(n)) return ['bone', 'region-neck']
  if (/costal cartilage/.test(n)) return ['cartilage', 'region-chest']
  if (/sternum| rib$|manubrium|xiphoid/.test(n)) return ['bone', 'region-chest']
  if (/scapula/.test(n)) return ['bone', limb('scapula')]
  if (/clavicle|humerus/.test(n)) return ['bone', limb('shoulder')]
  if (/radius|ulna/.test(n)) return ['bone', limb('elbow')]
  if (/finger|thumb|carpal|capitate|hamate|lunate|pisiform|scaphoid|trapez|triquetral/.test(n)) return ['bone', limb('wrist')]
  if (/sacrum/.test(n)) return ['bone', 'region-pelvis']
  if (/hip bone/.test(n)) return ['bone', limb('hip')]
  if (/patella|femur/.test(n)) return ['bone', limb('knee')]
  if (/tibia|fibula/.test(n)) return ['bone', limb('calf')]
  if (/toe|tarsal|talus|calcaneus|cuneiform|cuboid|foot/.test(n)) return ['bone', limb('ankle')]
  return ['bone', null] // skull, retained for orientation only
}

// Join duplicated OBJ vertices inside this part only. Never weld adjacent bones or muscles.
function weld(positions, normals, indices) {
  const seen = new Map()
  const original = new Uint32Array(positions.length / 3)
  const smooth = new Float32Array(positions.length)
  for (let i = 0; i < original.length; i++) {
    const key = [0, 1, 2].map(k => Math.round(positions[i * 3 + k] * 1e6)).join('/')
    if (!seen.has(key)) seen.set(key, i)
    const v = original[i] = seen.get(key)
    for (let k = 0; k < 3; k++) smooth[v*3+k] += normals[i*3+k]
  }
  return { smooth, joined: indices.map(i => original[i]) }
}

const data = [], parts = []
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
for (const p of atlas.parts) {
  const info = classify(p)
  if (!info) continue
  const [kind, region] = info
  if (region && !validRegions.has(region)) throw new Error(region)
  if (!chunks.has(p.chunk)) chunks.set(p.chunk, fs.readFileSync(join(source, 'body-' + p.chunk + '.bin')))
  const bytes = chunks.get(p.chunk)
  if (bytes.length !== atlas.chunks[p.chunk].bytes) throw new Error('Incomplete chunk ' + p.chunk)
  const pos = new Float32Array(bytes.buffer, bytes.byteOffset + p.positions, p.vertexCount * 3)
  const normals = new Int16Array(bytes.buffer, bytes.byteOffset + p.normals, p.vertexCount * 3)
  const indices = new Uint32Array(bytes.buffer, bytes.byteOffset + p.indices, p.indexCount)
  const { smooth, joined } = weld(pos, normals, indices)
  const target = Math.max(150, Math.floor(indices.length * (region ? 0.14 : 0.09) / 3) * 3)
  const [faces] = MeshoptSimplifier.simplify(joined, pos, 3, Math.min(indices.length, target), 0.011)
  const [remap, count] = MeshoptEncoder.reorderMesh(faces, true, true)
  const xyz = new Int16Array(count * 3)
  const normal = new Int8Array(count * 3)
  // These two meshes are contralateral to their FMA names in the export.
  const mirror = p.id === 'FJ1469' || p.id === 'FJ1469M'
  for (let i = 0; i < p.vertexCount; i++) {
    if (remap[i] >= count) continue
    const length = Math.hypot(smooth[i*3], smooth[i*3+1], smooth[i*3+2]) || 1
    for (let k = 0; k < 3; k++) {
      const sign = mirror && k === 0 ? -1 : 1
      xyz[remap[i] * 3 + k] = Math.round(pos[i * 3 + k] * 10000 * sign)
      normal[remap[i] * 3 + k] = Math.round(smooth[i * 3 + k] * 127 / length * sign)
    }
  }
  if (mirror) {
    for (let i = 0; i < faces.length; i += 3) [faces[i], faces[i+1]] = [faces[i+1], faces[i]]
  }
  if (!count || count > 65535 || !faces.length) throw Error('Invalid mesh ' + p.id)
  let side = muscles.get(p.id)?.side || (/\bleft\b/i.test(p.name) ? 'L' : /\bright\b/i.test(p.name) ? 'R' : '')
  if (/^FJ(1543|1550|1552)M?$/.test(p.id)) side = p.id.endsWith('M') ? 'L' : 'R'
  const title = translatedName(p.name)
  if (title.includes('undefined')) throw Error(p.name)
  parts.push({ id: p.id, fma: p.conceptId, name: p.name, title, side, region, kind, count, indices: faces.length })
  data.push(Buffer.from(xyz.buffer), Buffer.from(new Uint16Array(faces).buffer), Buffer.from(normal.buffer))
  if (count % 2) data.push(Buffer.alloc(1)) // keep the next Int16Array aligned
}
const header = Buffer.from(JSON.stringify(parts))
const prefix = Buffer.alloc(8)
prefix.write('SH01', 0)
prefix.writeUInt32LE(header.length, 4)
const packed = gzipSync(Buffer.concat([prefix, header, Buffer.alloc(header.length % 2), ...data]), { level: 9 })
fs.writeFileSync('src/static/body/atlas-v1.bin', packed)
console.log(parts.length, 'parts,', parts.reduce((s, p) => s + p.indices / 3, 0), 'triangles,', packed.length, 'bytes')
