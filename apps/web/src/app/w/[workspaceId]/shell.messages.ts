import { defineMessages } from '@/i18n/define';

/** The workspace's error, loading and not-found screens. */
export const shellMessages = defineMessages(
  {
    errorTitle: 'This screen could not be shown',
    retry: 'Try again',
    errorBody:
      'Nothing you made has been lost: jobs, posts and the calendar live on the server. If this keeps happening, the reference below is what to quote.',
    reference: 'Reference {digest}',
    loading: 'Loading',
    notFoundMeta: 'Not found',
    notFoundTitle: 'There is nothing at this address',
    notFoundBody:
      'The link may be old, or it may point to something in a workspace you are not a member of. Nothing has been lost; it is simply not here.',
  },
  {
    errorTitle: '这个页面无法显示',
    retry: '重试',
    errorBody: '你创作的内容都没有丢失：任务、帖子和日历都保存在服务器上。如果问题反复出现，请提供下面的参考编号。',
    reference: '参考编号 {digest}',
    loading: '加载中',
    notFoundMeta: '未找到',
    notFoundTitle: '这个地址什么都没有',
    notFoundBody: '链接可能已过期，或者指向了一个你不是成员的工作区里的内容。没有任何内容丢失，只是它不在这里。',
  },
);
