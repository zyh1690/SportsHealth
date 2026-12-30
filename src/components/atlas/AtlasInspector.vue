<template>
  <view class="inspector surface-card">
    <view class="details">
      <view class="breadcrumb">
        <button role="button" tabindex="0" class="catalog-trigger" @tap="emit('catalog')"><PhListBullets :size="17" weight="bold" />部位目录</button>
        <button role="button" tabindex="0" v-if="part && region" class="from-region" @tap="emit('region', region.id)"><PhCaretLeft :size="13" />{{ region.name }}</button>
        <text v-else class="side-note">按人体自身分左右</text>
      </view>
      <view aria-live="polite">
        <view class="part-heading">
          <text class="name">{{ part ? partName(part) : region?.name }}</text>
          <text v-if="part" class="kind">{{ kindLabels[part.kind] }}</text>
        </view>
        <text class="english">{{ part ? part.name + ' · ' + part.fma : region?.english }}</text>
      </view>
      <view class="actions">
        <button role="button" tabindex="0" :disabled="!parts.length" class="focus" @tap="emit('focus')">
          <PhCrosshair :size="17" />{{ focused ? '查看全身' : '定位放大' }}
        </button>
        <button role="button" tabindex="0" :disabled="!parts.length" class="isolate" :class="{ pressed: isolated }" @tap="emit('isolate')">
          <PhCubeFocus :size="18" />{{ isolated ? '显示全部' : '单独显示' }}
        </button>
        <button role="button" tabindex="0" v-if="part && !isolated" class="hide" aria-label="隐藏所选结构" title="隐藏所选结构，查看下层" @tap="emit('hide')">
          <PhEyeSlash :size="18" />隐藏
        </button>
      </view>
    </view>
    <view v-if="region" class="tabs">
      <button role="button" tabindex="0" :class="{ chosen: !anatomy }" @tap="anatomy = false">相关问题 <text>{{ conditions.length }}</text></button>
      <button role="button" tabindex="0" :class="{ chosen: anatomy }" @tap="anatomy = true">解剖结构 <text>{{ structures.length }}</text></button>
    </view>
    <view v-if="!region" class="footnote">这个结构可用于观察人体方位，问题库暂未收录该部位。可从部位目录继续探索。</view>
    <view v-else-if="anatomy" :key="'anatomy' + region.id" class="scroll">
      <text class="muted">点选结构可透过表层查看位置</text>
      <button role="button" tabindex="0" v-for="entry in structures" :key="entry.id" class="structure row" :class="{ active: part?.id === entry.id }" @tap="emit('part', entry)">
        <view class="tissue" :class="entry.kind"></view>
        <view class="row-copy">
          <text>{{ partName(entry) }}</text>
          <text class="minor">{{ entry.name }}</text>
        </view>
        <PhCrosshair v-if="part?.id === entry.id" :size="18" />
        <PhCaretRight v-else :size="15" />
      </button>
    </view>
    <view v-else :key="'conditions' + region.id" class="scroll">
      <text class="muted">按{{ region.name }}关联，所选结构不代表疼痛来源</text>
      <button role="button" tabindex="0" v-for="condition in conditions" :key="condition.id" class="row condition" @tap="openCondition(condition.id)">
        <view class="row-copy">
          <text>{{ condition.name }}</text>
          <text class="minor">{{ condition.symptoms }}</text>
        </view>
        <PhCaretRight :size="16" />
      </button>
      <button role="button" tabindex="0" class="open-region" @tap="emit('open', region.id)">查看{{ region.name }}全部问题 <PhArrowRight :size="16" /></button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { PhArrowRight, PhCaretLeft, PhCaretRight, PhCrosshair, PhCubeFocus, PhEyeSlash, PhListBullets } from '@phosphor-icons/vue'
import { conditionsForRegion } from '../../data/index.js'
import { kindLabels, partName, relatedTo } from '../../data/atlas/model.mjs'

const props = defineProps({ parts: Array, part: Object, region: Object, isolated: Boolean, focused: Boolean })
const emit = defineEmits(['region', 'part', 'open', 'catalog', 'isolate', 'focus', 'hide'])
const anatomy = ref(false)
const conditions = computed(() => props.region ? conditionsForRegion(props.region.id) : [])
const structures = computed(() => {
  if (!props.region) return []
  const { id, primary } = props.region
  function rank(p) {
    const i = primary.indexOf(p.title.split(' · ')[0])
    if (i !== -1) return i
    return p.region === id ? 2 : 3
  }
  return props.parts.filter(p => relatedTo(p, id)).sort((a,b) => rank(a) - rank(b))
})
function openCondition(id) { uni.navigateTo({ url: '/pages/condition/condition?id=' + id }) }
</script>

<style scoped>
.inspector { display: flex; flex-direction: column; min-height: 0; min-width: 0; overflow: hidden; }
.details { padding: 15px 19px 0; }
.breadcrumb, .part-heading, .actions, .tabs, .row { display: flex; align-items: center; gap: 10px; }
.breadcrumb { justify-content: space-between; }
.catalog-trigger, .from-region { color: var(--color-teal-700); min-height: 34px; font-weight: 680; font-size: 13px; gap: 5px; }
.side-note { color: var(--color-text-secondary); font-size: 11px; }
.part-heading { margin-top: 14px; }
.name { font-weight: 770; font-size: 25px; line-height: 1.24; letter-spacing: -.02em; }
.kind { border-radius: 6px; font-size: 11px; background: var(--color-teal-050); color: var(--color-teal-700); padding: 4px 7px; flex-shrink: 0; }
.english { display: block; margin-top: 5px; font-size: 13px; color: var(--color-text-secondary); line-height: 1.45; }
.actions { margin: 18px 0 12px; }
.actions button { flex: 1; min-height: 42px; padding: 0 4px; border-radius: 11px; font-size: 13px; font-weight: 650; gap: 6px; }
.focus, .isolate.pressed { background: var(--color-teal-700); color: #fff; }
.isolate { color: var(--color-teal-800); background: var(--color-teal-050); }
.actions .hide { flex: 0 0 64px; color: var(--color-teal-800); border: 1px solid var(--border-soft); }
.tabs { padding: 0 20px; gap: 22px; border-bottom: 1px solid var(--border-soft); }
.tabs button { position: relative; min-height: 48px; gap: 6px; color: var(--color-text-secondary); font-size: 14px; font-weight: 590; }
.tabs text { font-size: 11px; line-height: 18px; min-width: 18px; padding: 0 4px; border-radius: 5px; background: var(--color-surface-soft); }
.tabs .chosen { color: var(--color-teal-700); font-weight: 740; }
.tabs .chosen text { background: var(--color-teal-050); }
.tabs .chosen::before { content: ''; position: absolute; bottom: 0; inset-inline: 0; background: currentColor; height: 3px; border-radius: 3px; }
.scroll { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: 0 19px 10px; }
.row { width: 100%; text-align: left; padding: 13px 0; border-bottom: 1px solid var(--border-soft); color: var(--color-teal-700); }
.row-copy { min-width: 0; flex: 1; color: var(--color-text); font-size: 14px; font-weight: 690; }
.minor { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 5px; font-size: 12px; color: var(--color-text-secondary); line-height: 1.55; font-weight: 400; }
.structure .minor { display: block; font-size: 11px; margin-top: 2px; }
.structure { padding: 11px 4px; }
.structure.active { background: var(--color-teal-050); }
.tissue { width: 8px; height: 8px; background: #ba9067; border-radius: 50%; }
.tissue.muscle { background: #c3695a; }
.tissue.cartilage { background: #7c9eaa; }
.tissue.tendon { background: #a89c7a; }
.muted, .footnote { display: block; font-size: 11px; color: var(--color-text-secondary); margin-top: 14px; line-height: 1.65; }
.footnote { margin: 18px; }
.open-region { margin-top: 8px; min-height: 42px; font-size: 13px; color: var(--color-teal-700); font-weight: 680; gap: 5px; }
@media (max-width: 819px), (min-width: 900px) and (max-width: 989px) {
  .details { padding: 10px 16px 0; }
  .part-heading { margin-top: 5px; }
  .name { font-size: 22px; }
  .actions { margin: 12px 0 6px; }
  .scroll { flex: none; max-height: 55svh; }
}
</style>
