import './style.css';
import { generateFileName } from './formatters';
import { createFileNameDisplay } from './ui';
import { doubanAdapter } from './parsers/douban';
import { wikipediaAdapter } from './parsers/wikipedia';
import type { SiteAdapter } from './types';

const adapters: SiteAdapter[] = [doubanAdapter, wikipediaAdapter];

const init = () => {
  const currentUrl = window.location.href;
  const adapter = adapters.find((a) => a.match(currentUrl));

  if (!adapter) return;

  let hasMounted = false;

  const tryExecute = () => {
    if (hasMounted) return true;

    const bookInfo = adapter.parse(document);
    if (bookInfo && (bookInfo.title || bookInfo.publisher || bookInfo.author)) {
      const fileName = generateFileName(bookInfo);
      const displayEl = createFileNameDisplay(fileName);
      adapter.mount(displayEl);
      hasMounted = true;
      return true;
    }
    return false;
  };

  // 1. 尝试直接执行
  if (tryExecute()) return;

  // 2. 如果页面尚未完全渲染（如 document-start），监听 DOM 变动
  const observer = new MutationObserver(() => {
    if (tryExecute()) {
      observer.disconnect();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // 页面加载完成后做最后一次保底尝试
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      tryExecute();
    });
  }
};

init();
