<script setup lang="ts">
import { ExternalLink, RefreshCw, Rss } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import type { RssWidgetConfig } from './RssWidgetConfig.vue';

const props = defineProps<{
  instanceId: string;
  config: RssWidgetConfig;
}>();

type FeedPost = {
  title: string;
  link: string;
  source: string;
  pubDate: string;
};

const { platform } = useStartpageRuntime();
const posts = ref<FeedPost[]>([]);
const loading = ref(false);
const errorHint = ref('');

function parseXmlFeed(xmlText: string, fallbackSource: string): FeedPost[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/xml');
  const feedTitle = doc.querySelector('channel > title, feed > title')?.textContent?.trim() || fallbackSource;

  const items = Array.from(doc.querySelectorAll('item, entry')).slice(0, 8);
  return items.map((node) => {
    const title = node.querySelector('title')?.textContent?.trim() || '无标题';
    const linkEl = node.querySelector('link');
    const link = linkEl?.getAttribute('href') || linkEl?.textContent?.trim() || '';
    const pubDate =
      node.querySelector('pubDate, published, updated')?.textContent?.trim()?.slice(0, 16) || '';
    return { title, link, source: feedTitle, pubDate };
  });
}

async function refreshFeeds() {
  const urls = props.config.feedUrls ?? [];
  if (urls.length === 0) return;

  loading.value = true;
  errorHint.value = '';
  const collected: FeedPost[] = [];

  for (const url of urls.slice(0, 5)) {
    try {
      const resp = await platform.fetchCors(url);
      if (!resp.ok) continue;
      const text = await resp.text();
      let host = url;
      try {
        host = new URL(url).hostname;
      } catch {
        // ignore
      }
      collected.push(...parseXmlFeed(text, host));
    } catch {
      // 跨域代理未部署或离线时降级展示订阅源清单
    }
  }

  posts.value = collected.slice(0, 20);
  if (posts.value.length === 0) {
    errorHint.value =
      platform.kind === 'extension'
        ? '暂未能拉取订阅内容，点击下方链接可直接访问'
        : '受浏览器跨域限制未能直接拉取，当前展示已订阅源链接';
  }
  loading.value = false;
}

onMounted(() => {
  void refreshFeeds();
});

watch(
  () => props.config.feedUrls,
  () => {
    void refreshFeeds();
  },
  { deep: true },
);

function openLink(url: string) {
  if (!url) return;
  void platform.openUrl(url, { newTab: true });
}
</script>

<template>
  <div class="flex h-full w-full flex-col gap-2.5 p-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <Rss class="h-4 w-4 text-accent" />
        <h3 class="truncate text-sm font-medium text-text-primary">{{ config.title || 'RSS 订阅' }}</h3>
      </div>
      <button
        type="button"
        aria-label="刷新订阅"
        class="flex h-7 w-7 items-center justify-center rounded-lg text-icon transition hover:bg-ghost-hover"
        @click="refreshFeeds"
      >
        <RefreshCw class="h-3.5 w-3.5" :class="loading ? 'animate-spin' : ''" />
      </button>
    </div>

    <ul v-if="posts.length > 0" class="flex flex-1 flex-col overflow-y-auto pr-0.5" :class="config.compactView ? 'gap-0.5' : 'gap-2'">
      <li v-for="(post, i) in posts" :key="`${post.link}-${i}`">
        <button
          type="button"
          class="flex w-full flex-col rounded-xl text-left transition hover:bg-ghost-hover"
          :class="config.compactView ? 'px-2 py-1' : 'bg-frosted/60 px-3 py-2'"
          @click="openLink(post.link)"
        >
          <span class="line-clamp-2 text-xs font-medium text-text-primary">{{ post.title }}</span>
          <span v-if="!config.compactView" class="mt-0.5 text-[10px] text-text-subtle">
            {{ post.source }}{{ post.pubDate ? ` · ${post.pubDate}` : '' }}
          </span>
        </button>
      </li>
    </ul>

    <div v-else class="flex flex-1 flex-col gap-1.5 overflow-y-auto">
      <p v-if="errorHint" class="text-[11px] leading-relaxed text-text-placeholder">{{ errorHint }}</p>
      <button
        v-for="url in config.feedUrls"
        :key="url"
        type="button"
        class="flex items-center gap-2 rounded-lg bg-frosted/60 px-2.5 py-1.5 text-left text-xs text-text-primary hover:bg-ghost-hover"
        @click="openLink(url)"
      >
        <ExternalLink class="h-3.5 w-3.5 shrink-0 text-icon" />
        <span class="truncate">{{ url }}</span>
      </button>
    </div>
  </div>
</template>
