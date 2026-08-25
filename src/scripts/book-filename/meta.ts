import type { MonkeyUserScript } from 'vite-plugin-monkey';

export const meta: MonkeyUserScript = {
  name: '图书文件名生成',
  namespace: 'https://github.com/NanamiMio/UserScripts',
  version: '0.2.1',
  description: '在豆瓣图书与多语言维基百科条目页面提取图书信息并生成规范化文件名，便于电子书整理与重命名',
  author: 'Mio (with ChatGPT and DeepSeek)',
  license: 'GPL-3.0',
  homepageURL: 'https://github.com/NanamiMio/UserScripts',
  supportURL: 'https://github.com/NanamiMio/UserScripts/issues',
  match: [
    'https://book.douban.com/subject/*',
    'https://*.wikipedia.org/*',
  ],
  icon: 'https://book.douban.com/favicon.ico',
  'run-at': 'document-start',
};

export default meta;
