import type { BookInfo, SiteAdapter } from '../types';

export const parseDouban = (root: ParentNode = document): BookInfo | null => {
  const infoDiv = root.querySelector('#info');
  if (!infoDiv) return null;

  const info: BookInfo = { title: '' };
  const nodes = infoDiv.childNodes;
  let currentLine = '';
  const lines: string[] = [];

  nodes.forEach((node) => {
    if (node.nodeName === 'BR') {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = '';
      }
    } else if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE) {
      currentLine += (node.textContent || '').replace(/\s+/g, ' ').trim();
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  const keyMap: Record<string, keyof Omit<BookInfo, 'title'>> = {
    '作者': 'author',
    '出版社': 'publisher',
    '副标题': 'subtitle',
    '译者': 'translator',
    '出版年': 'year',
    'ISBN': 'isbn',
  };

  lines.forEach((line) => {
    for (const [key, prop] of Object.entries(keyMap)) {
      if (line.startsWith(key)) {
        info[prop] = line.replace(`${key}:`, '').trim();
        break;
      }
    }
  });

  const titleElement = root.querySelector('h1 span');
  info.title = titleElement?.textContent?.trim() || '';

  return info.title ? info : null;
};

export const mountDouban = (element: HTMLElement, root: ParentNode = document): boolean => {
  // 插入在标题 span 之后、.clear 之前，在 h1 标题行内靠右浮动展示
  const titleSpan = root.querySelector('h1 span[property="v:itemreviewed"], h1 span');
  if (titleSpan && titleSpan.parentNode) {
    titleSpan.parentNode.insertBefore(element, titleSpan.nextSibling);
    return true;
  }

  const h1 = root.querySelector('h1');
  if (h1) {
    const clearDiv = h1.querySelector('.clear');
    if (clearDiv) {
      h1.insertBefore(element, clearDiv);
    } else {
      h1.appendChild(element);
    }
    return true;
  }

  const subjectWrap = root.querySelector('.subjectwrap');
  if (subjectWrap) {
    subjectWrap.appendChild(element);
    return true;
  }

  return false;
};

export const doubanAdapter: SiteAdapter = {
  name: 'douban',
  match: (url: string) => /book\.douban\.com\/subject\/\d+/.test(url),
  parse: parseDouban,
  mount: (el) => mountDouban(el),
};
