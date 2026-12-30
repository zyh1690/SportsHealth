// BodyParts3D display names. The full English name and FMA identifier remain available.
const terms = {
  'abductor digiti minimi of foot': '小趾展肌', 'flexor digiti minimi brevis of foot': '小趾短屈肌',
  'opponens digiti minimi of foot': '小趾对掌肌', 'flexor hallucis brevis': '拇短屈肌（足）',
  'adductor hallucis': '拇收肌（足）', 'abductor hallucis': '拇展肌（足）',
  'adductor brevis': '短收肌', 'adductor longus': '长收肌', 'adductor magnus': '大收肌',
  'adductor minimus': '小收肌', 'extensor digitorum longus': '趾长伸肌', 'extensor hallucis brevis': '拇短伸肌（足）',
  'extensor hallucis longus': '拇长伸肌（足）', 'flexor accessorius': '足底方肌', 'flexor digitorum brevis': '趾短屈肌',
  'flexor digitorum longus': '趾长屈肌', 'flexor hallucis longus': '拇长屈肌（足）',
  'gemellus inferior': '下孖肌', 'gemellus superior': '上孖肌', 'gluteus maximus': '臀大肌',
  'gluteus medius': '臀中肌', 'gluteus minimus': '臀小肌', gracilis: '股薄肌', iliacus: '髂肌',
  'obturator externus': '闭孔外肌', 'obturator internus': '闭孔内肌', pectineus: '耻骨肌',
  piriformis: '梨状肌', plantaris: '跖肌', popliteus: '腘肌', 'psoas major': '腰大肌',
  'quadratus femoris': '股方肌', 'rectus femoris': '股直肌', sartorius: '缝匠肌',
  semimembranosus: '半膜肌', semitendinosus: '半腱肌', soleus: '比目鱼肌',
  'vastus intermedius': '股中间肌', 'vastus lateralis': '股外侧肌', 'vastus medialis': '股内侧肌',
  'biceps femoris': '股二头肌', gastrocnemius: '腓肠肌', 'tibialis anterior': '胫骨前肌',
  'tibialis posterior': '胫骨后肌', 'fibularis brevis': '腓骨短肌', 'fibularis longus': '腓骨长肌',
  'fibularis tertius': '第三腓骨肌', 'tensor fasciae latae': '阔筋膜张肌',
  'iliotibial tract': '髂胫束', 'calcaneal tendon': '跟腱', 'long plantar ligament': '足底长韧带',
  'interosseous membrane of leg': '小腿骨间膜', 'interosseous membrane of forearm': '前臂骨间膜',
  'linea alba': '腹白线', 'pectoralis major': '胸大肌', 'pectoralis minor': '胸小肌',
  'external intercostal muscle': '肋间外肌', 'internal intercostal muscle': '肋间内肌',
  'innermost intercostal muscle': '肋间最内肌', 'external oblique': '腹外斜肌',
  'serratus anterior': '前锯肌', subclavius: '锁骨下肌', 'transversus thoracis': '胸横肌',
  'set of levatores costarum breves': '肋短提肌', 'set of levatores costarum longi': '肋长提肌',
  'abductor digiti minimi of hand': '小指展肌', 'flexor pollicis brevis': '拇短屈肌',
  'flexor digiti minimi brevis of hand': '小指短屈肌', 'extensor carpi ulnaris': '尺侧腕伸肌',
  'flexor carpi ulnaris': '尺侧腕屈肌', 'pronator teres': '旋前圆肌',
  'flexor digitorum superficialis': '指浅屈肌', 'triceps brachii': '肱三头肌', 'biceps brachii': '肱二头肌',
  'adductor pollicis': '拇收肌', 'opponens digiti minimi of hand': '小指对掌肌',
  'abductor pollicis brevis': '拇短展肌', 'abductor pollicis longus': '拇长展肌',
  anconeus: '肘肌', brachialis: '肱肌', brachioradialis: '肱桡肌', coracobrachialis: '喙肱肌',
  'extensor carpi radialis brevis': '桡侧腕短伸肌', 'extensor carpi radialis longus': '桡侧腕长伸肌',
  'extensor digiti minimi': '小指伸肌', 'extensor digitorum': '指伸肌', 'extensor indicis': '示指伸肌',
  'extensor pollicis brevis': '拇短伸肌', 'extensor pollicis longus': '拇长伸肌',
  'flexor carpi radialis': '桡侧腕屈肌', 'flexor digitorum profundus': '指深屈肌',
  'flexor pollicis longus': '拇长屈肌', 'opponens pollicis': '拇对掌肌', 'palmaris longus': '掌长肌',
  'pronator quadratus': '旋前方肌', supinator: '旋后肌', 'set of dorsal interossei of hand': '手背侧骨间肌',
  'set of lumbricals of hand': '手蚓状肌', 'set of palmar interossei of hand': '手掌侧骨间肌',
  'infraspinatus muscle': '冈下肌', supraspinatus: '冈上肌', 'teres major': '大圆肌', 'teres minor': '小圆肌',
  subscapularis: '肩胛下肌', 'levator scapulae': '肩胛提肌', deltoid: '三角肌', trapezius: '斜方肌',
  'lumbar rotator': '腰回旋肌', 'cervical rotator': '颈回旋肌', 'thoracic rotator': '胸回旋肌',
  'iliocostalis cervicis': '颈髂肋肌', 'iliocostalis lumborum': '腰髂肋肌', 'iliocostalis thoracis': '胸髂肋肌',
  'longissimus capitis': '头最长肌', 'longissimus cervicis': '颈最长肌', 'longissimus thoracis': '胸最长肌',
  'rhomboid major': '大菱形肌', 'rhomboid minor': '小菱形肌', 'semispinalis capitis': '头半棘肌',
  'semispinalis cervicis': '颈半棘肌', 'semispinalis thoracis': '胸半棘肌',
  'serratus posterior inferior': '下后锯肌', 'serratus posterior superior': '上后锯肌',
  spinalis: '棘肌', 'spinalis thoracis': '胸棘肌', 'splenius capitis': '头夹肌', 'splenius cervicis': '颈夹肌',
  'lateral lumbar intertransversarius': '腰外侧横突间肌', 'medial lumbar intertransversarius': '腰内侧横突间肌',
  'set of anterior cervical intertransversarii': '颈前横突间肌', 'set of posterior cervical intertransversarii': '颈后横突间肌',
  'set of interspinales lumborum': '腰棘间肌', 'set of interspinales cervicis': '颈棘间肌',
  'interspinalis thoracis': '胸棘间肌', 'longus colli': '颈长肌', 'longus capitis': '头长肌',
  'obliquus capitis inferior': '头下斜肌', 'obliquus capitis superior': '头上斜肌',
  'rectus capitis anterior': '头前直肌', 'rectus capitis posterior major': '头后大直肌',
  'rectus capitis posterior minor': '头后小直肌', 'rectus capitis lateralis': '头外侧直肌',
  'scalenus anterior': '前斜角肌', 'scalenus medius': '中斜角肌', 'scalenus posterior': '后斜角肌',
  sternocleidomastoid: '胸锁乳突肌', diaphragm: '膈肌',
  'hip bone': '髋骨', 'xiphoid process': '剑突', atlas: '寰椎', axis: '枢椎', 'body of sternum': '胸骨体',
  ethmoid: '筛骨', 'frontal bone': '额骨', 'hyoid bone': '舌骨', calcaneus: '跟骨', capitate: '头状骨',
  clavicle: '锁骨', 'cuboid bone': '骰骨', femur: '股骨', fibula: '腓骨', hamate: '钩骨', humerus: '肱骨',
  'intermediate cuneiform bone': '中间楔骨', 'sesamoid bone of foot': '足籽骨', 'lateral cuneiform bone': '外侧楔骨',
  lunate: '月骨', maxilla: '上颌骨', 'medial cuneiform bone': '内侧楔骨', 'nasal bone': '鼻骨',
  'palatine bone': '腭骨', 'parietal bone': '顶骨', patella: '髌骨', pisiform: '豌豆骨', radius: '桡骨',
  scaphoid: '手舟骨', scapula: '肩胛骨', talus: '距骨', 'temporal bone': '颞骨', tibia: '胫骨',
  trapezium: '大多角骨', trapezoid: '小多角骨', triquetral: '三角骨', ulna: '尺骨', 'zygomatic bone': '颧骨',
  mandible: '下颌骨', manubrium: '胸骨柄', 'navicular bone of foot': '足舟骨', 'occipital bone': '枕骨',
  sacrum: '骶骨', 'sphenoid bone': '蝶骨', vomer: '犁骨', rib: '肋骨', 'costal cartilage': '肋软骨',
  'metacarpal bone': '掌骨', 'metatarsal bone': '跖骨', 'cervical vertebra': '颈椎', 'thoracic vertebra': '胸椎',
  'lumbar vertebra': '腰椎', 'lumbrical of foot': '足蚓状肌', 'plantar interosseous of foot': '足底骨间肌',
}
const sections = {
  long: '长头', short: '短头', medial: '内侧头', lateral: '外侧头', transverse: '横部', oblique: '斜头',
  abdominal: '腹部', acromial: '肩峰部', clavicular: '锁骨部', sternocostal: '胸肋部', humeral: '肱骨头',
  superficial: '浅头', spinal: '肩胛冈部', ulnar: '尺骨头', ascending: '升部', descending: '降部',
  'inferior oblique': '下斜部', 'superior oblique': '上斜部', 'vertical intermediate': '垂直部',
}
const ordinals = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ')
const digits = {
  'big toe': '拇趾', 'second toe': '第2趾', 'third toe': '第3趾', 'fourth toe': '第4趾', 'little toe': '第5趾',
  thumb: '拇指', 'index finger': '示指', 'middle finger': '中指', 'ring finger': '环指', 'little finger': '小指',
}

export function translatedName(name) {
  const base = name.toLowerCase().replace(/\b(left|right) /g, '')
  if (terms[base]) return terms[base]
  if (base.includes('tooth')) {
    const jaw = base.startsWith('upper') ? '上颌' : '下颌'
    if (base.includes('incisor')) return jaw + (base.includes('lateral') ? '侧切牙' : '中切牙')
    if (base.includes('canine')) return jaw + '尖牙'
    return jaw + (base.includes('first') ? '第一' : '第二') + (base.includes('premolar') ? '前磨牙' : '磨牙')
  }
  if (base.includes('phalanx')) {
    const position = { distal: '远节', middle: '中节', proximal: '近节' }[base.split(' ')[0]]
    return digits[base.split(' of ')[1]] + position + (base.includes('toe') ? '趾骨' : '指骨')
  }
  if (base.includes('intervertebral disk')) {
    // FJ3211 has no level in its export label. Keep its unqualified name.
    if (!base.includes(' of ')) return '椎间盘'
    const segment = base.split(' of ')[1]
    const level = segment === 'axis' ? 2 : ordinals.indexOf(segment.split(' ')[0]) + 1
    const area = segment.includes('lumbar') ? 'L' : segment.includes('thoracic') ? 'T' : 'C'
    const start = area + level
    const end = { C7: 'T1', T12: 'L1', L5: 'S1' }[start] || area + (level + 1)
    return start + '–' + end + ' 椎间盘'
  }
  const order = ordinals.indexOf(base.split(' ')[0]) + 1
  if (order) return '第' + order + terms[base.slice(base.indexOf(' ') + 1)]
  const [section, muscle] = base.split(/ (?:part|head) of /)
  if (!terms[muscle] || !sections[section]) throw Error('Unknown structure ' + name)
  return terms[muscle] + ' · ' + sections[section]
}
