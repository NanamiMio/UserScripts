/**
 * 跨脚本共享的通用工具函数
 */

/**
 * 元素等待助手
 */
export const waitForElement = <T extends Element = Element>(
  selector: string,
  root: ParentNode = document
): Promise<T> => {
  return new Promise((resolve) => {
    const existing = root.querySelector<T>(selector);
    if (existing) {
      return resolve(existing);
    }

    const observer = new MutationObserver(() => {
      const el = root.querySelector<T>(selector);
      if (el) {
        observer.disconnect();
        resolve(el);
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  });
};
