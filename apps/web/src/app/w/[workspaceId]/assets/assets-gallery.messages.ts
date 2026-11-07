import { defineMessages } from '@/i18n/define';

export const assetsPageMessages = defineMessages(
  {
    metaTitle: 'Assets',
    title: 'Assets',
    description: 'Everything this workspace has generated, newest first.',
  },
  {
    metaTitle: '素材',
    title: '素材',
    description: '此工作区生成的所有内容，最新的在前。',
  },
);

export const assetsGalleryMessages = defineMessages(
  {
    emptyTitle: 'Nothing generated yet',
    emptyBody: 'Everything you make in Studio shows up here, newest first.',
    loading: 'Loading…',
    loadMore: 'Load more',
  },
  {
    emptyTitle: '还没有生成任何内容',
    emptyBody: '你在工作室里创作的所有内容都会显示在这里，最新的在前。',
    loading: '加载中…',
    loadMore: '加载更多',
  },
);
