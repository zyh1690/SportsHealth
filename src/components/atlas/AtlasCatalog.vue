<template>
  <view class="catalog" role="dialog" aria-label="解剖目录">
    <view class="head">
      <text>解剖目录</text>
      <button role="button" tabindex="0" aria-label="关闭目录" @tap="emit('close')"><PhX :size="20" /></button>
    </view>
    <view class="query">
      <PhMagnifyingGlass :size="18" />
      <input v-model="query" aria-label="搜索解剖结构" placeholder="搜部位、肌肉、骨骼或 FMA 编号" />
      <button role="button" tabindex="0" v-if="query" aria-label="清空" @tap="query = ''"><PhX :size="16" /></button>
    </view>
    <view :key="term" class="catalog-scroll">
      <view v-for="group in groups" :key="group.name" class="catalog-section">
        <text class="group-name">{{ group.name }}</text>
        <view class="grid">
          <button role="button" tabindex="0" v-for="item in group.items" :key="item.id" :class="{ current: regionId === item.id }" @tap="emit('region', item.id)">
            {{ item.name }} <PhCaretRight :size="14" />
          </button>
        </view>
      </view>
      <view v-if="results.length" class="catalog-section">
        <text class="group-name">结构 · {{ results.length }}</text>
        <button role="button" tabindex="0" v-for="p in results" :key="p.id" class="result" @tap="emit('part', p)">
          <view>{{ partName(p) }}<text>{{ p.name }} · {{ p.fma }}</text></view>
          <PhCaretRight :size="15" />
        </button>
      </view>
      <text v-if="!groups.length && !results.length" class="hint">没有匹配项，试试“肩胛”或“股骨”。</text>
      <text v-else-if="!term" class="hint">左右以模型自身为准。输入名称可在 {{ parts.length }} 个结构中查找。</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { PhCaretRight, PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { landmarks, regionGroups } from '../../data/atlas/regions.mjs'
import { partName } from '../../data/atlas/model.mjs'

const props = defineProps({ parts: Array, regionId: String })
const emit = defineEmits(['region', 'part', 'close'])
const query = ref('')
const term = computed(() => query.value.trim().toLowerCase().replace(/\s/g, ''))
const matches = s => s.toLowerCase().replace(/\s/g, '').includes(term.value)
const groups = computed(() => regionGroups.map(group => ({
  name: group.name,
  items: group.keys.flatMap(key => Object.values(landmarks).filter(m =>
    m.group === key && matches(m.name + ' ' + m.english))),
})).filter(group => group.items.length))
const results = computed(() => term.value
  ? props.parts.filter(p => matches([partName(p), p.name, p.fma, p.id].join(' '))) : [])
</script>

<style scoped>
.catalog { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 18px 18px 0; background: var(--color-surface); z-index: 6; }
.head, .query, .grid button, .result { display: flex; align-items: center; justify-content: space-between; }
.head { margin-bottom: 12px; font-size: 19px; font-weight: 760; }
.head button, .query button { width: 36px; height: 36px; }
.query { gap: 9px; padding: 0 12px; background: var(--color-surface-soft); border-radius: 10px; color: var(--color-teal-700); }
.query input { flex: 1; height: 44px; font-size: 13px; }
.catalog-scroll { min-height: 0; overflow-y: auto; padding-bottom: 20px; scrollbar-width: thin; }
.group-name { display: block; margin: 20px 0 10px; color: var(--color-text-secondary); font-size: 12px; font-weight: 680; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.grid button { padding: 0 10px; min-height: 42px; font-size: 13px; border: 1px solid var(--border-soft); border-radius: 10px; }
.grid button.current { background: var(--color-teal-050); border-color: var(--color-teal-500); color: var(--color-teal-800); }
.result { padding: 12px 2px; border-top: 1px solid var(--border-soft); font-size: 14px; font-weight: 650; text-align: left; gap: 8px; }
.result text, .hint { display: block; margin-top: 4px; color: var(--color-text-secondary); font-size: 11px; font-weight: 400; line-height: 1.6; }
.hint { margin-top: 18px; }
</style>
