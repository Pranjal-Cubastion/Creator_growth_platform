import { defineMessages } from '@/i18n/define';

export const workLedgerMessages = defineMessages(
  {
    region: 'What is happening',
    working: 'Working',
    count: '{index} of {total}',
    seconds: '{n}s',
  },
  {
    region: '当前进度',
    working: '处理中',
    count: '{index} / {total}',
    seconds: '{n} 秒',
  },
);
