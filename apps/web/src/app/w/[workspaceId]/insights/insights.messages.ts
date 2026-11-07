import { defineMessages } from '@/i18n/define';

export const insightsMessages = defineMessages(
  {
    metaTitle: 'Insights',
    title: 'Insights',
    description: "What worked, measured against this workspace's own baseline.",

    reportsInstagram: 'Instagram reports reach, views, likes, comments, saves and shares.',
    reportsLinkedin:
      'LinkedIn reports reactions and comments on your own posts. Impressions need organisation access, so they are not shown.',

    standingAbove: 'Above your usual',
    standingTypical: 'About usual',
    standingBelow: 'Below your usual',

    publishedPosts: 'Published posts',
    publishedPostsNote:
      'Numbers come from the platforms when this page opens. Nothing here is estimated.',
    emptyTitle: 'Nothing published yet',
    emptyDescription:
      'Insights stay empty until posts have gone out and the platforms report on them.',
    noCaption: 'No caption',
    reach: 'Reach',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    saves: 'Saves',
    shares: 'Shares',
    viewPost: 'View post ↗',

    baseline: 'Your baseline',
    baselineNote:
      "The median of this workspace's own posts. A post is judged against these, not against anyone else.",
    baselineNone: 'nothing reported yet.',
    baselineOne: 'one post so far, which is not yet a baseline.',
    baselineMedian: '{median} across {n} posts.',
  },
  {
    metaTitle: '洞察',
    title: '洞察',
    description: '哪些内容表现好，以本工作区自身的基准衡量。',

    reportsInstagram: 'Instagram 提供覆盖人数、播放量、点赞、评论、收藏和分享数据。',
    reportsLinkedin:
      'LinkedIn 提供你本人帖子的回应和评论数据。曝光量需要组织权限，因此不显示。',

    standingAbove: '高于平时',
    standingTypical: '与平时相当',
    standingBelow: '低于平时',

    publishedPosts: '已发布的帖子',
    publishedPostsNote: '数据在打开此页面时从各平台获取。这里没有任何估算值。',
    emptyTitle: '还没有发布任何内容',
    emptyDescription: '帖子发布且平台返回数据之前，洞察会一直为空。',
    noCaption: '无文案',
    reach: '覆盖',
    views: '播放',
    likes: '点赞',
    comments: '评论',
    saves: '收藏',
    shares: '分享',
    viewPost: '查看帖子 ↗',

    baseline: '你的基准',
    baselineNote: '本工作区自身帖子的中位数。帖子只与这些数据比较，而不是与其他任何人比较。',
    baselineNone: '暂无数据。',
    baselineOne: '目前只有一条帖子，还不足以形成基准。',
    baselineMedian: '{n} 条帖子的中位数为 {median}。',
  },
);
