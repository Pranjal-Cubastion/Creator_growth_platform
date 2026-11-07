import { defineMessages } from '@/i18n/define';

/**
 * The step text comes from @cgp/core in English; it is looked up here by step key
 * (`profileTitle`, `brandWhat`, …) so it can be read in either language.
 */
export const firstRunMessages = defineMessages(
  {
    heading: 'Getting started',
    progress: '{done} of {total} done',
    progressLabel: 'Setup progress',
    required: 'Required',
    notNow: 'Not now',
    doItNow: 'Do it now',

    profileTitle: 'Tell us about your content',
    profileWhat: 'Eight questions: what you make, where, for what goal and in what voice.',
    profileCta: 'Answer them',
    profileBreaks: 'Nothing can be generated until these are answered. Every prompt is built on them.',

    brandTitle: 'Set the look',
    brandWhat: 'Two colours, a font and a logo, applied to every image and caption card.',
    brandCta: 'Set it up',
    brandBreaks: 'Images still generate, in the default palette, with no logo on them.',

    accountTitle: 'Connect a channel',
    accountWhat: 'Instagram or LinkedIn, so finished posts have somewhere to go.',
    accountCta: 'Connect one',
    accountBreaks:
      'You can write, generate and schedule. Nothing will publish, and the sync centre stays empty.',

    generateTitle: 'Make something',
    generateWhat: 'A script, a storyboard or a reel, from one line of intent.',
    generateCta: 'Open the Studio',
    generateBreaks: 'This is the one step that is not setup. It is what the other three were for.',
  },
  {
    heading: '快速上手',
    progress: '已完成 {done}/{total}',
    progressLabel: '设置进度',
    required: '必填',
    notNow: '稍后再说',
    doItNow: '现在就做',

    profileTitle: '介绍一下你的内容',
    profileWhat: '八个问题：你做什么内容、发在哪里、目标是什么、用什么语气。',
    profileCta: '去回答',
    profileBreaks: '回答这些问题之前无法生成任何内容。每条提示词都基于这些答案。',

    brandTitle: '设定视觉风格',
    brandWhat: '两种颜色、一种字体和一个 Logo，应用到每张图片和文案卡片上。',
    brandCta: '去设置',
    brandBreaks: '图片仍可生成，但会使用默认配色，且不带 Logo。',

    accountTitle: '连接一个渠道',
    accountWhat: 'Instagram 或 LinkedIn，让完成的帖子有处可发。',
    accountCta: '去连接',
    accountBreaks: '你仍可撰写、生成和排期，但不会发布任何内容，同步中心也会一直为空。',

    generateTitle: '做点东西',
    generateWhat: '一句话说出意图，生成脚本、故事板或短视频。',
    generateCta: '打开工作室',
    generateBreaks: '这是唯一不属于设置的一步。前面三步都是为它准备的。',
  },
);
