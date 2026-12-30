// Each independent mesh keeps its source IDs so a ray hit can link back to the catalog.
export function unpackAtlas(bytes) {
  const { buffer, byteOffset } = bytes
  const header = new DataView(buffer, byteOffset, bytes.byteLength)
  if (header.getUint32(0) !== 0x53483031) throw Error('Invalid SportsHealth atlas')
  const end = 8 + header.getUint32(4, true)
  const parts = JSON.parse(new TextDecoder().decode(bytes.subarray(8, end)))
  let offset = end + end % 2
  function take(Type, length) {
    const result = new Type(buffer, byteOffset + offset, length)
    offset += result.byteLength
    return result
  }
  for (const part of parts) {
    part.xyz = take(Int16Array, part.count * 3)
    part.faces = take(Uint16Array, part.indices)
    part.normal = take(Int8Array, part.count * 3)
    offset += offset % 2
  }
  if (offset !== bytes.byteLength || !parts.length) throw Error('Incomplete atlas')
  return parts
}

export const isBone = part => part.kind === 'bone' || part.kind === 'cartilage'
export const kindLabels = { muscle: '肌肉', tendon: '结缔组织', bone: '骨骼', cartilage: '软骨与椎间盘' }
export const partName = p => ({ R: '右', L: '左' }[p.side] || '') + p.title

// Secondary regions are provided for navigation, not a statement about pain origin.
const crossings = {
  股骨: ['hip', 'thigh'], 髋骨: ['pelvis', 'glute'], 骶骨: ['lumbar', 'glute'],
  胫骨: ['knee', 'ankle'], 腓骨: ['ankle', 'knee'], 肱骨: ['elbow'],
  尺骨: ['wrist'], 桡骨: ['wrist'], 肩胛骨: ['shoulder'],
  臀大肌: ['hip'], 臀中肌: ['hip'], 腰大肌: ['lumbar'], 股直肌: ['hip'],
  腓肠肌: ['knee'], 髂胫束: ['hip'], 跟腱: ['calf'], 腹外斜肌: ['pelvis'],
  胸大肌: ['shoulder'], 斜方肌: ['neck'], 胸最长肌: ['lumbar'],
}
export function relatedTo(part, regionId) {
  if (!regionId) return false
  if (part.region === regionId) return true
  const side = part.side === 'L' ? '-left' : '-right'
  const also = crossings[part.title.split(' · ')[0]] || []
  return also.some(key => {
    const id = 'region-' + key
    return id === regionId || (part.side ? id + side === regionId : regionId.startsWith(id + '-'))
  })
}

export function hitRegion(part, y) {
  const limb = key => 'region-' + key + (part.side === 'L' ? '-left' : '-right')
  if (part.title === '股骨' && y > 0.79) return limb('hip')
  if (['胫骨', '腓骨'].includes(part.title)) {
    if (y < 0.126) return limb('ankle')
    if (y > 0.395) return limb('knee')
  }
  if (part.title === '肱骨' && y < 1.2) return limb('elbow')
  if (['尺骨', '桡骨'].includes(part.title) && y < 0.96) return limb('wrist')
  return part.region
}
