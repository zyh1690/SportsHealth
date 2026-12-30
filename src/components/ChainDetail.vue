<template>
  <view v-if="condition" :class="{ 'chain-detail': !linksOnly }">
    <view v-if="!linksOnly" class="detail-topline">
      <view>
        <text class="detail-name">{{ condition.name }}</text>
        <text class="detail-caption">当前选择 · 不等于医学诊断</text>
      </view>
      <view class="detail-link" @tap="goDetail(condition.id)">
        查看详情 <PhArrowSquareOut :size="15" />
      </view>
    </view>
    <text v-if="!linksOnly" class="detail-description">{{ condition.description }}</text>

    <view v-if="relations.length" class="relation-list">
      <view v-for="relation in relations" :key="relation.from + '>' + relation.to" class="relation-card">
        <view class="relation-head" role="link" @tap="goDetail(otherId(relation))">
          <text class="relation-direction">{{ relation.from === activeId ? '下游' : '上游' }}</text>
          <text class="relation-target">{{ conditionName(otherId(relation)) }}</text>
          <text class="status-badge" :class="relation.status">{{ statusLabel(relation.status) }}</text>
          <PhArrowSquareOut :size="15" />
        </view>
        <text class="relation-note">{{ relation.note }}</text>
        <view v-if="relation.reference" class="relation-source" @tap.stop="openUrl(relation.reference.url)">
          <PhBookOpenText :size="16" />
          <text>{{ relation.reference.name }}</text>
          <PhArrowSquareOut :size="14" />
        </view>
      </view>
    </view>
    <view v-else class="detail-empty">当前关注项中没有直接关联。查看详情可了解其他相关问题。</view>
  </view>
</template>

<script setup>
import { PhArrowSquareOut, PhBookOpenText } from '@phosphor-icons/vue'
import { getCondition } from '../data/index.js'
import { openUrl } from '../utils/url.js'

const props = defineProps({
  linksOnly: Boolean,
  condition: { type: Object, default: null },
  relations: { type: Array, default: () => [] },
  activeId: { type: String, default: '' },
})

function otherId(relation) { return relation.from === props.activeId ? relation.to : relation.from }
function conditionName(id) { return getCondition(id)?.name || id }
function statusLabel(status) {
  return {
    'personal-observation': '个人观察',
    'source-supported': '资料支持',
    'needs-validation': '需验证',
  }[status] || '需验证'
}
function goDetail(id) { uni.navigateTo({ url: `/pages/condition/condition?id=${id}` }) }
</script>

<style scoped>
.chain-detail { min-width: 0; padding: 16px; background: var(--color-surface); border: 1px solid var(--border-soft); border-radius: var(--radius-md); box-shadow: var(--shadow-card); }
.detail-topline { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.detail-name { display: block; font-size: 19px; font-weight: 780; }
.detail-caption { display: block; margin-top: 4px; color: var(--color-text-muted); font-size: 11px; }
.detail-link { flex-shrink: 0; min-height: 44px; display: flex; align-items: center; gap: 5px; color: var(--color-teal-700); font-size: 12px; font-weight: 700; }
.detail-description { display: block; margin-top: 13px; color: var(--color-text-secondary); font-size: 13px; line-height: 1.65; }
.relation-list { margin-top: 16px; display: grid; gap: 9px; }
.relation-card { padding: 8px 13px 13px; background: var(--color-surface); border: 1px solid var(--border-soft); border-radius: 13px; }
.relation-head { min-height: 44px; display: flex; align-items: center; gap: 6px; cursor: pointer; color: var(--color-teal-700); }
.relation-direction { color: var(--color-text-secondary); font-size: 12px; }
.relation-target { min-width: 0; flex: 1; font-size: 14px; font-weight: 750; }
.status-badge { padding: 3px 7px; border-radius: 999px; color: var(--color-amber-700); background: var(--color-amber-100); font-size: 12px; font-weight: 720; }
.status-badge.source-supported { color: var(--color-teal-700); background: var(--color-teal-050); }
.status-badge.personal-observation { color: #5f587d; background: #eeebf8; }
.relation-note { display: block; margin-top: 3px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.6; }
.relation-source { min-height: 44px; margin-top: 8px; padding: 6px 9px; display: inline-flex; align-items: center; gap: 6px; color: var(--color-teal-700); background: var(--color-teal-050); border-radius: 10px; font-size: 12px; font-weight: 680; }
.detail-empty { margin-top: 16px; padding: 14px; color: var(--color-text-muted); background: #f7f5ef; border-radius: 13px; font-size: 12px; line-height: 1.6; }
</style>
