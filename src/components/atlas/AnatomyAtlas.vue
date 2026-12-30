<template>
  <view ref="atlas" class="atlas" :class="{ expanded }">
    <view class="stage" ref="stage">
      <view class="studio"></view>
      <view class="viewport" ref="viewport"></view>
      <view v-if="ready && showLabels" class="viewport labels">
        <view v-for="label in camera.labels" :key="label.id" class="callout"
          :class="[label.sign === -1 ? 'west' : 'east', { active: label.active }]"
          :style="{ left: label.x + 'px', top: label.y + 'px', width: label.dx + 'px' }">
          <view class="dot"></view>
          <button role="button" tabindex="0" :title="label.name" @tap="onLabel(label)">{{ label.name }}</button>
        </view>
      </view>
      <view v-if="hover" class="tooltip" :style="{ left: hover.x + 'px', top: hover.y + 'px' }">{{ hover.name }}</view>
      <view class="studio-top">
        <view class="strip systems">
          <button role="button" tabindex="0" v-for="item in layers" :key="item.id" :class="{ enabled: layer === item.id }" :aria-pressed="layer === item.id" @tap="setLayer(item.id)">
            <PhPersonSimple v-if="item.id === 'muscle'" :size="17" />
            <PhBone v-else-if="item.id === 'bone'" :size="17" />
            <PhStack v-else :size="17" />
            {{ item.label }}
          </button>
        </view>
        <view class="tools">
          <button role="button" tabindex="0" class="icon" :class="{ on: showLabels }" :aria-pressed="showLabels" aria-label="部位标注" title="部位标注" @tap="showLabels = !showLabels"><PhTag :size="19" /></button>
          <button role="button" tabindex="0" class="icon" :aria-label="expanded ? '退出全屏' : '全屏查看'" :title="expanded ? '退出全屏' : '全屏查看'" @tap="expanded = !expanded">
            <PhCornersIn v-if="expanded" :size="20" /><PhCornersOut v-else :size="20" />
          </button>
        </view>
      </view>
      <view v-if="ready" class="strip zoom-tools">
        <button role="button" tabindex="0" class="icon" aria-label="放大" title="放大" @tap="viewer.zoomAt(1.3)"><PhPlus :size="17" /></button>
        <text class="percent">{{ Math.round(camera.zoom * 100) }}%</text>
        <button role="button" tabindex="0" class="icon" aria-label="缩小" title="缩小" @tap="viewer.zoomAt(1 / 1.3)"><PhMinus :size="17" /></button>
        <button role="button" tabindex="0" class="icon hand" :class="{ on: pan }" :aria-pressed="pan" aria-label="平移" title="平移（Shift + 拖动）" @tap="pan = !pan"><PhHand :size="18" /></button>
        <button role="button" tabindex="0" class="icon" aria-label="复位" title="复位" @tap="reset"><PhArrowCounterClockwise :size="18" /></button>
      </view>
      <view v-if="!ready" class="loading">
        <PhCube :size="37" weight="duotone" />
        <text>正在载入三维人体</text>
        <button role="button" tabindex="0" @tap="emit('fallback', '')">切换到二维图</button>
      </view>
      <view v-else class="studio-bottom">
        <button role="button" tabindex="0" class="source" aria-label="模型来源与操作说明" title="模型来源与操作说明" @tap="info = true">
          <PhInfo :size="16" /> BodyParts3D
        </button>
        <view class="strip directions">
          <button role="button" tabindex="0" v-for="(dir,i) in directions" :key="dir.name" :class="{ enabled: direction === i }" @tap="viewer.orient(dir.angle)">{{ dir.name }}</button>
        </view>
        <button role="button" tabindex="0" class="flat" @tap="emit('fallback', '')">二维图</button>
      </view>
      <view v-if="ready && (isolated || expanded || reveal || hidden.size)" class="status">
        <button role="button" tabindex="0" v-if="isolated || expanded || reveal" @tap="isolated ? toggleIsolation() : restoreContext()">
          {{ isolated ? '单独显示' : reveal ? '透视定位' : '已选择' }} · {{ part ? partName(part) : region?.name }}
          <PhX v-if="isolated || reveal" :size="14" /><PhCaretRight v-else :size="14" />
        </button>
        <button role="button" tabindex="0" v-if="hidden.size && !isolated" @tap="restoreHidden"><PhEye :size="16" />恢复隐藏 ({{ hidden.size }})</button>
      </view>
      <view v-if="info" class="shade" @tap.self="info = false">
        <view class="info" role="dialog" aria-label="图谱使用说明">
          <view class="info-heading">图谱使用说明<button role="button" tabindex="0" aria-label="关闭说明" @tap="info = false"><PhX :size="20" /></button></view>
          <text>拖动旋转，滚轮或双指缩放。按住 Shift 或切换手掌工具可平移。轻点选中结构，双击放大。方向键可旋转，按 0 复位。</text>
          <text>肌肉层同时显示骨架。透视层淡化软组织，便于选择深部骨骼。左右以模型本人为准。</text>
          <text>选自成年男性参考模型，做过筛选、减面、着色、侧别校正和中文标注。未包含全部解剖结构，仅用于运动教育，不能据此诊断疼痛。</text>
          <text class="license">BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International</text>
          <view class="credits">
            <button role="button" tabindex="0" v-for="link in credits" :key="link.label" @tap="openUrl(link.url)">{{ link.label }} <PhArrowSquareOut :size="13" /></button>
          </view>
        </view>
      </view>
    </view>
    <view class="side-panel" :inert="expanded || info">
      <AtlasInspector :inert="catalog" :parts="parts" :part="part" :region="region" :isolated="isolated" :focused="camera.zoom > 1.35"
        @region="selectRegion" @part="selectStructure" @catalog="catalog = true" @open="emit('open', $event)" @focus="toggleFocus" @isolate="toggleIsolation" @hide="hideStructure" />
      <view v-if="catalog" class="catalog-frame" @tap.self="catalog = false">
        <AtlasCatalog :parts="parts" :region-id="regionId" @region="selectRegion" @part="selectStructure" @close="catalog = false" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import {
  PhArrowCounterClockwise, PhArrowSquareOut, PhBone, PhCaretRight, PhCornersIn,
  PhCornersOut, PhCube, PhEye, PhHand, PhInfo, PhMinus, PhPersonSimple, PhPlus, PhStack,
  PhTag, PhX,
} from '@phosphor-icons/vue'
import './buttons.css'
import AtlasInspector from './AtlasInspector.vue'
import AtlasCatalog from './AtlasCatalog.vue'
import { directions, landmarks, nearestDirection } from '../../data/atlas/regions.mjs'
import { isBone, partName, relatedTo } from '../../data/atlas/model.mjs'
import { openUrl } from '../../utils/url.js'

const props = defineProps({ initialRegionId: String, initialPartId: String })
const emit = defineEmits(['open', 'fallback', 'select'])
const layers = [{ id: 'muscle', label: '肌肉' }, { id: 'bone', label: '骨骼' }, { id: 'xray', label: '透视' }]
const credits = [
  { label: 'BodyParts3D', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { label: 'Human Atlas', url: 'https://github.com/ashemag/human-atlas/blob/1c38bf35c254a891200d3cedecfd57abebe83d8d/public/ATTRIBUTION.md' },
  { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
]
const atlas = ref(null)
const viewport = ref(null)
const stage = ref(null)
const ready = ref(false)
const parts = shallowRef([])
const regionId = ref(props.initialRegionId || 'region-shoulder-right')
const region = computed(() => landmarks[regionId.value])
const part = shallowRef(null)
const hidden = shallowRef(new Set())
const layer = ref('muscle')
const isolated = ref(false)
const reveal = ref(false)
const showLabels = ref(true)
const expanded = ref(false)
const info = ref(false)
const catalog = ref(false)
const pan = ref(false)
const camera = shallowRef({ yaw: 0, zoom: 1, labels: [] })
const direction = computed(() => nearestDirection(camera.value.yaw))
const hover = ref(null)
const abort = new AbortController()
let viewer, timer, pin
const element = ref => ref.value.$el || ref.value

function sync() {
  hover.value = null
  viewer?.set({
    regionId: regionId.value, partId: part.value?.id || '', layer: layer.value,
    isolate: isolated.value, reveal: reveal.value, pan: pan.value, hidden: hidden.value, pin,
  })
}
watch(pan, sync)
function updateSelection(p, id, point) {
  pin = point
  part.value = p
  regionId.value = id || ''
  emit('select', { regionId: regionId.value, partId: p?.id || '' })
  sync()
}
function bringIntoView() {
  const node = element(stage)
  const rect = node.getBoundingClientRect()
  if (rect.top < -12 || rect.bottom > window.innerHeight) node.scrollIntoView({ block: 'start' })
}
function selectRegion(id, fromLabel = false) {
  catalog.value = false
  isolated.value = reveal.value = false
  hidden.value = new Set()
  if (layer.value === 'bone' && !parts.value.some(p => isBone(p) && relatedTo(p, id))) layer.value = 'muscle'
  updateSelection(null, id)
  if (!fromLabel) {
    const mark = landmarks[id]
    viewer?.go(mark.rear ? 180 : 0, mark.anchor, mark.span)
    bringIntoView()
  }
}
function selectStructure(p) {
  const fromDirectory = catalog.value
  catalog.value = false
  reveal.value = !isolated.value
  if (hidden.value.has(p.id)) hidden.value = new Set([...hidden.value].filter(id => id !== p.id))
  if (!isBone(p) && layer.value === 'bone') layer.value = 'muscle'
  const id = !fromDirectory && relatedTo(p, regionId.value) ? regionId.value : p.region
  updateSelection(p, id)
  viewer.focus()
  bringIntoView()
}
function onLabel(label) {
  if (label.active) viewer.focus()
  else selectRegion(label.id, true)
}
function setLayer(next) {
  if (next === layer.value) return
  layer.value = next
  reveal.value = false
  if (next === 'bone' && part.value && !isBone(part.value)) {
    isolated.value = false
    updateSelection(null, regionId.value)
  }
  if (next === 'bone' && !parts.value.some(p => isBone(p) && relatedTo(p, regionId.value))) isolated.value = false
  sync()
}
function toggleIsolation() {
  isolated.value = !isolated.value
  if (isolated.value && layer.value === 'bone' && !parts.value.some(p => isBone(p) && relatedTo(p, regionId.value)) && !part.value) layer.value = 'muscle'
  reveal.value = false
  if (!part.value) hidden.value = new Set()
  sync()
  if (isolated.value) viewer.focus()
  else viewer.go(camera.value.yaw)
  bringIntoView()
}
function hideStructure() {
  if (!part.value || isolated.value) return
  hidden.value = new Set([...hidden.value, part.value.id])
  reveal.value = false
  updateSelection(null, regionId.value || 'region-neck')
  bringIntoView()
}
function restoreHidden() {
  hidden.value = new Set()
  sync()
}
function toggleFocus() {
  if (camera.value.zoom > 1.35) {
    reveal.value = isolated.value = false
    sync()
    viewer.go(camera.value.yaw)
  } else viewer.focus()
  bringIntoView()
}
function restoreContext() {
  if (reveal.value) { reveal.value = false; sync() }
  else expanded.value = false
}
function reset() {
  pan.value = isolated.value = reveal.value = false
  hidden.value = new Set()
  sync()
  viewer.go(0)
}
// The uni-app H5 runtime renders a uni-button custom element.
function activateButton(event) {
  if (event.target.localName !== 'uni-button' || !['Enter', ' '].includes(event.key)) return
  event.preventDefault()
  if (!event.repeat) event.target.click()
}
function closeOverlay(event) {
  if (event.key !== 'Escape') return
  if (info.value) info.value = false
  else if (catalog.value) catalog.value = false
  else expanded.value = false
}
watch(expanded, value => {
  const root = document.documentElement
  root.classList.toggle('atlas-fullscreen', value)
})
function showHover(p,x,y) {
  if (!p) { hover.value = null; return }
  const rect = element(stage).getBoundingClientRect()
  hover.value = { name: partName(p), x: Math.max(85, Math.min(rect.width - 85, x - rect.left)), y: y - rect.top - 41 }
}
onMounted(async () => {
  document.addEventListener('keydown', closeOverlay)
  element(atlas).addEventListener('keydown', activateButton)
  await nextTick()
  const signal = abort.signal
  timer = setTimeout(() => abort.abort('timeout'), 35000)
  try {
    const { createViewer, loadAtlas } = await import('../../data/atlas/renderer.mjs')
    const data = await loadAtlas('./static/body/atlas-v1.bin', signal)
    if (signal.aborted) return
    viewer = createViewer(element(viewport), data, {
      camera: state => { camera.value = state },
      hover: showHover,
      pick({ part: p, region: id, pin: point }, twice) {
        if (part.value?.id !== p.id) reveal.value = false
        updateSelection(p, id, point)
        if (twice) viewer.focus()
      },
      lost: () => emit('fallback', '三维显示已中断，已切换到二维图。'),
    })
    parts.value = data
    ready.value = true
    const initial = data.find(p => p.id === props.initialPartId)
    if (initial) selectStructure(initial)
    else {
      sync()
      if (region.value?.rear) viewer.go(180)
    }
  } catch (err) {
    if (signal.aborted && signal.reason !== 'timeout') return
    emit('fallback', err.message === 'WebGL2' ? '当前设备不支持三维显示，已切换到二维图。' : '三维模型未载入，可检查网络后重试。')
  } finally {
    clearTimeout(timer)
  }
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  abort.abort()
  element(atlas).removeEventListener('keydown', activateButton)
  document.removeEventListener('keydown', closeOverlay)
  document.documentElement.classList.remove('atlas-fullscreen')
  viewer?.destroy()
})
</script>

<style scoped>
.atlas { display: grid; grid-template-columns: minmax(0, 1fr) clamp(304px, 27vw, 388px); grid-template-rows: 100%; gap: 16px; height: clamp(576px, 100dvh - 128px, 1040px); }
.stage { position: relative; overflow: hidden; min-width: 0; border-radius: 20px; background: #13272b; color: #e9f5f4; user-select: none; isolation: isolate; container-type: inline-size; }
.studio { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 42%, #3e595d 0%, #263f44 48%, #122629 97%); }
.studio::before { content: ''; position: absolute; inset: 0; opacity: .1; background: radial-gradient(#b4cfce .75px, transparent 1px) center / 24px 24px; }
.viewport { position: absolute; inset: 0; }
.labels { pointer-events: none; }
.callout { position: absolute; height: 1px; color: #e1eeec; background: #bfd6d682; }
.callout.west { transform: translateX(-100%); }
.callout button { position: absolute; top: 50%; transform: translateY(-50%); font-weight: 540; font-size: 13px; white-space: nowrap; min-height: 29px; padding: 0 9px; border-radius: 7px; pointer-events: auto; text-shadow: 0 1px 5px #12272d; }
.west button { right: 100%; }
.east button { left: 100%; }
.callout .dot { position: absolute; top: -2.5px; width: 6px; height: 6px; border-radius: 50%; background: #e4efeb; box-shadow: 0 0 0 3px #14252940; }
.west .dot { right: -3px; }
.east .dot { left: -3px; }
.callout.active { background: #72ebd7; }
.callout.active .dot { background: #7fffe2; box-shadow: 0 0 0 4px #57c3b959, 0 0 0 1px #134539; }
.callout.active button, .callout button:hover { color: #092d2d; background: #9df3de; text-shadow: none; font-weight: 690; max-width: 72px; display: block; line-height: 29px; overflow: hidden; text-overflow: ellipsis; }
.strip, .tools, .studio-top, .studio-bottom, .source, .directions, .status { display: flex; align-items: center; }
.studio-top, .studio-bottom { position: absolute; inset-inline: 16px; justify-content: space-between; pointer-events: none; }
.studio-top { top: 14px; }
.expanded .studio-top { top: max(14px, env(safe-area-inset-top)); }
.studio-bottom { bottom: 14px; }
.expanded .studio-bottom { bottom: max(14px, env(safe-area-inset-bottom)); }
.studio-top > *, .studio-bottom > * { pointer-events: auto; }
.strip, .tools .icon, .status button { background: rgba(11,31,35,.76); border: 1px solid #d7f6f426; box-shadow: 0 3px 8px #091a1b10; border-radius: 12px; }
.strip { padding: 3px; }
.strip button, .tools .icon { min-height: 34px; border-radius: 9px; font-size: 13px; font-weight: 600; color: #d6e5e4; gap: 5px; }
.systems button { padding: 0 13px; }
.strip button.enabled { background: #d8f4ef; color: #163f3b; box-shadow: 0 2px 8px #0c201f30; }
.tools { gap: 8px; }
.tools .icon { width: 40px; height: 40px; border-radius: 12px; }
.icon.on { background: #285c58; color: #b3f3dd; border-color: #88c2b668; }
.zoom-tools { position: absolute; top: 50%; right: 15px; transform: translateY(-50%); flex-direction: column; gap: 2px; }
.zoom-tools .icon { width: 35px; height: 35px; }
.zoom-tools .hand { margin-top: 4px; }
.zoom-tools .hand::before { content: ''; width: 65%; height: 1px; position: absolute; top: -3px; background: #edf6f42b; }
.percent { margin: 0 auto; font-size: 10px; color: #b6cdcb; font-variant-numeric: tabular-nums; }
.source, .flat { color: #bad0cf; font-size: 11px; min-height: 38px; gap: 4px; }
.flat { font-size: 12px; padding: 0 6px; }
.directions { position: absolute; left: 50%; transform: translateX(-50%); }
.directions button { width: 53px; font-size: 12px; }
.status { position: absolute; bottom: 69px; left: 50%; transform: translateX(-50%); max-width: 95%; flex-wrap: wrap; justify-content: center; gap: 4px; width: max-content; }
.status button { min-height: 34px; color: #a5efdf; font-size: 12px; padding: 0 12px; gap: 7px; white-space: nowrap; }
.tooltip { position: absolute; padding: 5px 10px; border-radius: 8px; background: #071c20ef; font-size: 12px; transform: translateX(-50%); pointer-events: none; }
.side-panel { position: relative; display: grid; grid-template-rows: minmax(0,1fr); min-width: 0; }
.catalog-frame { position: absolute; inset: 0; overflow: hidden; border-radius: var(--radius-md); border: 1px solid var(--border-soft); }
.loading, .shade { display: flex; position: absolute; inset: 0; justify-content: center; align-items: center; flex-direction: column; }
.loading { gap: 14px; font-size: 15px; color: #d9f4f1; }
.loading button { text-decoration: underline; font-size: 12px; padding: 8px; }
.shade { z-index: 7; background: #031c2077; padding: 14px; }
.info { padding: 16px 19px 10px; background: var(--color-surface); color: var(--color-text); border-radius: 16px; max-width: 388px; overflow-y: auto; }
.info-heading { display: flex; justify-content: space-between; align-items: center; font-size: 17px; font-weight: 700; }
.info-heading button { width: 36px; height: 36px; }
.info text { display: block; margin-top: 10px; font-size: 13px; color: var(--color-text-secondary); line-height: 1.6; }
.info .license { border-top: 1px solid var(--border-soft); padding-top: 12px; font-size: 11px; }
.credits { display: flex; flex-wrap: wrap; gap: 12px; }
.credits button { gap: 3px; font-size: 12px; color: var(--color-teal-700); font-weight: 600; min-height: 40px; }
.expanded .stage { position: fixed; inset: 0; border-radius: 0; z-index: 999; }
@media (hover:hover) {
  .strip button:not(.enabled):hover, .tools button:hover { background: #3f6567; }
  .source:hover, .flat:hover { color: white; }
  .side-panel :deep(button:hover) { filter: brightness(.9); }
  .side-panel :deep(.row:hover) { background: #f5f8f5; }
}
@media (max-width: 819px), (min-width: 900px) and (max-width: 989px) {
  .atlas { height: auto; grid-template: clamp(430px, 61svh, 685px) auto / minmax(0, 1fr); gap: 12px; }
  .stage { scroll-margin-top: 10px; }
  .catalog-frame { position: fixed; inset: 0; z-index: 999; background: #09242077; border-radius: 0; }
  .catalog-frame :deep(.catalog) { inset: auto 0 0; max-height: 85dvh; padding-bottom: env(safe-area-inset-bottom); border-radius: 20px 20px 0 0; }
}
@container (max-width: 570px) {
  .studio-top, .studio-bottom { inset-inline: 10px; }
  .studio-top { top: 10px; }
  .studio-bottom { bottom: 8px; }
  .callout button { font-size: 12px; padding: 0 6px; }
  .zoom-tools { top: 68px; right: 9px; transform: none; background: transparent; border: 0; box-shadow: none; padding: 0; }
  .zoom-tools .icon { width: 31px; height: 31px; min-height: 31px; background: #0f252a80; }
  .zoom-tools .on { background: #285c58; }
  .source { width: 60px; flex-direction: column; gap: 1px; font-size: 9px; }
  .directions button { width: 46px; }
  .systems button { padding: 0 10px; font-size: 12px; }
}
@container (max-width: 460px) {
  .zoom-tools { top: 57px; right: 9px; display: grid; grid-template-columns: 1fr 1fr; }
  .zoom-tools .hand::before, .percent { display: none; }
  .zoom-tools .hand { margin: 0; }
  .callout button { font-size: 11px; }
  .tools { gap: 6px; }
  .tools .icon { width: 36px; height: 37px; }
  .systems button { min-height: 31px; gap: 3px; padding: 0 8px; }
  .directions button { width: 43px; }
  .status { bottom: 58px; }
}
@container (max-width: 340px) {
  .systems button { padding: 0 6px; }
  .tools { gap: 3px; }
  .directions button { width: 38px; }
  .source { font-size: 8px; width: 48px; }
}
</style>
