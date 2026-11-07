import { defineMessages } from '@/i18n/define';

export const accountsMessages = defineMessages(
  {
    metaTitle: 'Accounts',
    title: 'Accounts',
    description: 'Connected accounts, their scopes and their limits.',

    instagramCan: 'Post a single JPEG image with a caption.',
    instagramCannot: 'Publish reels or carousels from here yet.',
    instagramNeeds: 'A Business or Creator account linked to a Facebook Page.',
    linkedinCan: 'Post text, with or without one image.',
    linkedinCannot: 'Publish video from here yet, or post as a company page.',
    linkedinNeeds: 'A personal LinkedIn account; it posts as you.',

    outcomeConnected: 'Connected. The token is stored encrypted.',
    outcomeRefused: 'The permission screen was cancelled, so nothing changed.',
    outcomeBadState: 'That connect link had expired or did not start here. Try again from this screen.',
    outcomeNotConfigured: 'This server has no app credentials for that platform yet.',
    outcomeExchangeFailed:
      'The platform refused to swap the code for a token. Its reason is in the server log.',
    outcomeDemoConnected:
      "Connected to the team's demo account. Posts from here really publish and are visible publicly — read the note below before sending anything.",
    outcomeDemoUnavailable: 'No demo account is set up for this platform yet.',

    expiryUnknown: 'The platform did not say when this expires.',
    expired: 'Expired on {when}. Reconnect before publishing.',
    expiresOne: 'Expires {when}, in 1 day.',
    expires: 'Expires {when}, in {n} days.',

    connections: 'Connections',
    connectionsNote: 'Tokens are stored encrypted and never shown, here or anywhere else.',
    notConnected: 'Not connected',
    connected: 'Connected',
    needsAttention: 'Needs attention',
    teamDemoBadge: "Team's demo account",
    reconnect: 'Reconnect',
    connect: 'Connect {platform}',
    noAppTitle: 'Set {prefix}_CLIENT_ID and _CLIENT_SECRET on the server',
    noApp: 'No app configured',
    useDemo: "Use the team's demo account",
    demoNoteBefore:
      "This is the team's own {platform} account, shared so a demo can show a real post going out. ",
    demoNoteStrong: 'Anything sent from here really publishes',
    demoNoteAfter:
      " and is visible to the public under the team's name — nothing private, nothing you would not want attached to it. Posting limits and the platform's daily quota are shared with everyone else borrowing this account.",
    scopes: 'Scopes:',
    scopesUnknown: 'unknown',
    can: 'Can',
    cannot: 'Cannot',
    needs: 'Needs',
  },
  {
    metaTitle: '账号',
    title: '账号',
    description: '已连接的账号、授权范围及其限制。',

    instagramCan: '发布单张 JPEG 图片并附文案。',
    instagramCannot: '暂不支持在此发布短视频或轮播图。',
    instagramNeeds: '一个已关联 Facebook 主页的商业账号或创作者账号。',
    linkedinCan: '发布文字，可附一张图片。',
    linkedinCannot: '暂不支持在此发布视频，也不能以公司主页身份发帖。',
    linkedinNeeds: '一个个人 LinkedIn 账号；将以你本人的身份发帖。',

    outcomeConnected: '已连接。令牌已加密保存。',
    outcomeRefused: '授权页面已取消，没有任何更改。',
    outcomeBadState: '该连接链接已过期，或并非从这里发起。请在此页面重试。',
    outcomeNotConfigured: '此服务器尚未配置该平台的应用凭据。',
    outcomeExchangeFailed: '平台拒绝用授权码换取令牌。具体原因见服务器日志。',
    outcomeDemoConnected:
      '已连接到团队的演示账号。从这里发出的帖子会真实发布并公开可见——发送任何内容前请先阅读下方说明。',
    outcomeDemoUnavailable: '该平台尚未设置演示账号。',

    expiryUnknown: '平台未说明此授权何时过期。',
    expired: '已于 {when} 过期。发布前请重新连接。',
    expiresOne: '将于 {when} 过期，还剩 1 天。',
    expires: '将于 {when} 过期，还剩 {n} 天。',

    connections: '连接',
    connectionsNote: '令牌加密保存，在这里或其他任何地方都不会显示。',
    notConnected: '未连接',
    connected: '已连接',
    needsAttention: '需要处理',
    teamDemoBadge: '团队演示账号',
    reconnect: '重新连接',
    connect: '连接 {platform}',
    noAppTitle: '请在服务器上设置 {prefix}_CLIENT_ID 和 _CLIENT_SECRET',
    noApp: '未配置应用',
    useDemo: '使用团队演示账号',
    demoNoteBefore: '这是团队自己的 {platform} 账号，共享出来以便演示真实发帖。',
    demoNoteStrong: '从这里发送的任何内容都会真实发布',
    demoNoteAfter:
      '，并以团队名义公开可见——不要发布私密内容或任何你不希望与之关联的内容。发帖限制和平台每日配额由所有借用此账号的人共享。',
    scopes: '授权范围：',
    scopesUnknown: '未知',
    can: '可以',
    cannot: '不能',
    needs: '需要',
  },
);
