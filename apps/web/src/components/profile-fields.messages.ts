import { defineMessages, type Translate } from '@/i18n/define';

export const profileFieldsMessages = defineMessages(
  {
    removeTag: 'Remove {tag}',
    full: "That's the most ({max})",
    count: '{n} of {max}. Press Enter to add your own.',
    forExample: 'For example:',
  },
  {
    removeTag: '移除 {tag}',
    full: '已达上限（{max}）',
    count: '{n} / {max}。按回车添加你自己的。',
    forExample: '例如：',
  },
);

/**
 * The suggested answers from PROFILE_OPTIONS (packages/core/src/profile.ts), as the reader sees
 * them. The English strings ARE the core values: the value saved stays the English one, only the
 * label changes. An answer that is not a suggestion (typed by the person) is shown as typed.
 */
export const profileOptionMessages = defineMessages(
  {
    shortVideo: 'Short video',
    carousel: 'Carousel',
    singleImage: 'Single image',
    textPost: 'Text post',
    stories: 'Stories',
    longVideo: 'Long video',
    soloCreator: 'Solo creator',
    creatorWithEditor: 'Creator with an editor',
    smallTeam: 'Small team',
    brandOrBusiness: 'Brand or business',
    oneAWeek: '1 post a week',
    threeAWeek: '3 posts a week',
    fiveAWeek: '5 posts a week',
    everyDay: 'Every day',
    toneWarm: 'Warm, direct, practical',
    tonePlayful: 'Playful and witty',
    toneCalm: 'Calm and expert',
    toneBold: 'Bold and energetic',
    toneHonest: 'Honest and personal',
  },
  {
    shortVideo: '短视频',
    carousel: '轮播图',
    singleImage: '单图',
    textPost: '纯文字帖子',
    stories: '快拍',
    longVideo: '长视频',
    soloCreator: '个人创作者',
    creatorWithEditor: '创作者 + 剪辑师',
    smallTeam: '小团队',
    brandOrBusiness: '品牌或企业',
    oneAWeek: '每周 1 条',
    threeAWeek: '每周 3 条',
    fiveAWeek: '每周 5 条',
    everyDay: '每天',
    toneWarm: '温暖、直接、实用',
    tonePlayful: '俏皮幽默',
    toneCalm: '沉稳专业',
    toneBold: '大胆有活力',
    toneHonest: '真诚、有个人色彩',
  },
);

/**
 * Field names as the version history lists them (PROFILE_LABELS and BRAND_KIT_LABELS in
 * packages/core), keyed by the English label core returns.
 */
export const profileChangeMessages = defineMessages(
  {
    firstVersion: 'First version',
    contentTypes: 'Content types',
    platforms: 'Platforms',
    teamShape: 'Who is posting',
    goal90d: '90 day goal',
    cadence: 'Cadence',
    pillars: 'Content pillars',
    tone: 'Tone',
    prohibitedWords: 'Words to avoid',
    language: 'Language',
    logo: 'Logo',
    colours: 'Colours',
    typography: 'Typography',
    tagline: 'Tagline',
  },
  {
    firstVersion: '第一个版本',
    contentTypes: '内容类型',
    platforms: '平台',
    teamShape: '发布者',
    goal90d: '90 天目标',
    cadence: '发布频率',
    pillars: '内容支柱',
    tone: '语气',
    prohibitedWords: '禁用词',
    language: '语言',
    logo: '标志',
    colours: '颜色',
    typography: '字体',
    tagline: '标语',
  },
);

/** Validation messages core returns for the profile and the brand kit, keyed by their English. */
export const profileIssueMessages = defineMessages(
  {
    pickContent: 'Pick at least one kind of content',
    pickPlatform: 'Pick at least one platform',
    addPillar: 'Add at least one content pillar',
    pickColour: 'Pick at least one colour',
    threeColours: 'Three colours at most',
    uploadLogoAgain: 'Upload the logo again',
    fileEmpty: 'The file is empty',
    logoTooBig: 'Logos can be at most 2 MB',
    logoType: 'Logos must be PNG or JPEG',
    logoUnreadable: 'The image could not be read; it may be damaged',
  },
  {
    pickContent: '请至少选择一种内容类型',
    pickPlatform: '请至少选择一个平台',
    addPillar: '请至少添加一个内容支柱',
    pickColour: '请至少选择一种颜色',
    threeColours: '最多三种颜色',
    uploadLogoAgain: '请重新上传标志',
    fileEmpty: '文件为空',
    logoTooBig: '标志文件不能超过 2 MB',
    logoType: '标志必须是 PNG 或 JPEG 格式',
    logoUnreadable: '无法读取该图片，文件可能已损坏',
  },
);

/** Looks a core English string up in a group by its English text; unknown text passes through. */
function byEnglish<E extends Record<string, string>>(messages: { en: E }) {
  const index = new Map<string, keyof E & string>();
  for (const [key, english] of Object.entries(messages.en)) {
    index.set(english.trim().toLowerCase(), key as keyof E & string);
  }
  return (t: Translate<E>, english: string): string => {
    const key = index.get(english.trim().toLowerCase());
    return key ? t(key) : english;
  };
}

export const optionLabel = byEnglish(profileOptionMessages);
export const changeLabel = byEnglish(profileChangeMessages);
export const issueText = byEnglish(profileIssueMessages);
