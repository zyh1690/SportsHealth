// Coordinates in metres, BodyParts3D reference pose. X positive is the person's left.
// Each pair is mirrored; the anchor is a navigation landmark, not a diagnostic spot.
const paired = {
  shoulder: ['肩部', 'Shoulder', 0.188, 1.365, 0, 0.52, '三角肌', '锁骨'],
  scapula: ['肩胛区', 'Scapular region', 0.115, 1.336, -0.091, 0.54, '斜方肌', '肩胛骨'],
  elbow: ['肘部', 'Elbow', 0.229, 1.111, -0.018, 0.48, '肘肌', '尺骨'],
  wrist: ['腕部', 'Wrist', 0.269, 0.887, 0, 0.4, '桡侧腕屈肌', '手舟骨'],
  hip: ['髋部', 'Hip', 0.128, 0.888, 0.009, 0.54, '阔筋膜张肌', '髋骨'],
  glute: ['臀部', 'Gluteal region', 0.086, 0.874, -0.096, 0.56, '臀大肌', '髋骨'],
  thigh: ['大腿后侧', 'Posterior thigh', 0.088, 0.654, -0.07, 0.68, '股二头肌', '股骨'],
  knee: ['膝部', 'Knee', 0.081, 0.458, 0.029, 0.43, '髌骨', '股骨'],
  calf: ['小腿', 'Lower leg', 0.085, 0.289, -0.026, 0.55, '腓肠肌', '胫骨'],
  ankle: ['足踝', 'Ankle & foot', 0.09, 0.072, -0.02, 0.37, '跟腱', '距骨'],
}
const midline = {
  neck: ['颈部', 'Neck', 0, 1.464, 0.008, 0.44, '胸锁乳突肌', '第三颈椎'],
  chest: ['胸部', 'Chest', 0, 1.295, 0.108, 0.61, '胸大肌', '胸骨体'],
  abdomen: ['腹部', 'Abdomen', 0, 1.111, 0.099, 0.52, '腹外斜肌', '腹白线'],
  pelvis: ['骨盆', 'Pelvis', 0, 0.915, 0.014, 0.57, '髋骨', '骶骨'],
  'thoracic-spine': ['胸椎', 'Thoracic spine', 0, 1.287, -0.11, 0.58, '胸最长肌', '第6胸椎'],
  lumbar: ['腰椎', 'Lumbar spine', 0, 1.041, -0.082, 0.51, '腰髂肋肌', '第3腰椎'],
}
export const landmarks = {}
function landmark(group, item, side) {
  const [name, english, x, y, z, span, ...primary] = item
  const prefix = side === 'right' ? '右' : side ? '左' : ''
  const enSide = side === 'right' ? 'Right ' : side ? 'Left ' : ''
  const id = 'region-' + group + (side ? '-' + side : '')
  const rear = ['scapula', 'glute', 'thigh', 'lumbar', 'thoracic-spine'].includes(group)
  landmarks[id] = {
    id, group, side, name: prefix + name,
    english: enSide + english, primary,
    anchor: [side === 'right' ? -x : x, y, z], span, rear,
  }
}
for (const [group, item] of Object.entries(paired)) {
  landmark(group, item, 'right')
  landmark(group, item, 'left')
}
for (const [group, item] of Object.entries(midline)) landmark(group, item)

export const directions = [
  { name: '正面', angle: 0 }, { name: '右侧', angle: 90 },
  { name: '背面', angle: 180 }, { name: '左侧', angle: 270 },
]
export function nearestDirection(degrees) {
  return (Math.round(degrees / 90) % 4 + 4) % 4
}
export const regionGroups = [
  { name: '头颈与躯干', keys: ['neck', 'chest', 'thoracic-spine', 'abdomen', 'lumbar', 'pelvis'] },
  { name: '肩带与上肢', keys: ['shoulder', 'scapula', 'elbow', 'wrist'] },
  { name: '髋部与下肢', keys: ['hip', 'glute', 'thigh', 'knee', 'calf', 'ankle'] },
]
const front = ['neck','shoulder-right','chest','elbow-right','abdomen','wrist-left','hip-right','knee-left','calf-right','ankle-left']
const back = ['neck','scapula-left','thoracic-spine','elbow-left','lumbar','glute-right','thigh-left','knee-right','calf-left','ankle-right']
const lateral = ['neck','shoulder','scapula','elbow','lumbar','wrist','hip','thigh','knee','calf','ankle']
export function labelIds(direction, selected) {
  const side = direction === 1 ? 'right' : 'left'
  const keys = direction === 0 ? front : direction === 2 ? back
    : lateral.map(k => paired[k] ? k + '-' + side : k)
  const list = keys.map(k => 'region-' + k).filter(id => landmarks[id].group !== selected?.group)
  if (selected) list.unshift(selected.id)
  return list
}
