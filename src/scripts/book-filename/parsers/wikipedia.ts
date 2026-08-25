import type { BookInfo, SiteAdapter } from '../types';

/**
 * 语言无关的维基百科图书信息解析器
 * 支持：简体中文、繁体中文（台湾/香港）、英文、日文及通用 Infobox 模板
 */
export const parseWikipedia = (root: ParentNode = document): BookInfo | null => {
  const infobox = root.querySelector('table.infobox, .infobox');
  if (!infobox) return null;

  const info: BookInfo = { title: '' };

  // 1. 获取书名（优先 Infobox 标题，回退至页面 H1）
  const captionTitle = infobox.querySelector('caption.infobox-title, .infobox-title');
  const infoboxAbove = infobox.querySelector('th.infobox-above, .infobox-above');
  const heading = root.querySelector('#firstHeading, .firstHeading');

  if (captionTitle?.textContent?.trim()) {
    info.title = captionTitle.textContent.trim();
  } else if (infoboxAbove?.textContent?.trim()) {
    info.title = infoboxAbove.textContent.trim();
  } else if (heading?.textContent?.trim()) {
    info.title = heading.textContent.trim();
  }

  // 2. 检查是否有微格式 / COinS 元数据 (span.Z3988)
  const coinsSpan = infobox.querySelector('span.Z3988');
  if (coinsSpan) {
    const titleAttr = coinsSpan.getAttribute('title') || '';
    const params = new URLSearchParams(titleAttr);
    if (params.get('rft.btitle') && !info.title) {
      info.title = params.get('rft.btitle') || '';
    }
    if (params.get('rft.author') && !info.author) {
      info.author = params.get('rft.author') || '';
    }
    if (params.get('rft.pub') && !info.publisher) {
      info.publisher = params.get('rft.pub') || '';
    }
    if (params.get('rft.date') && !info.year) {
      info.year = params.get('rft.date') || '';
    }
    if (params.get('rft.isbn') && !info.isbn) {
      info.isbn = params.get('rft.isbn') || '';
    }
  }

  // 3. 遍历 infobox 表格行进行多语言标签匹配
  const rows = infobox.querySelectorAll('tr');
  let isBookInfobox = Boolean(coinsSpan);

  const AUTHOR_REGEX = /^(作者|著者|原著|編者|编者|author(s)?|written\s*by|writers?)$/i;
  const TRANSLATOR_REGEX = /^(译者|譯者|翻译|翻譯|translator(s)?|translated\s*by|訳者|日本語訳)$/i;
  const PUBLISHER_REGEX =
    /^(出版[机機]构|出版[機机]構|出版社|出版商|[发發]行商|出版者|出版公司|[发發]行公司|publisher(s)?|published\s*by|[发發]行所|発売元|出版元)$/i;
  const YEAR_REGEX =
    /^(出版[时時]间|出版[時时]间|出版[時时]間|出版日期|出版年份|出版年|[发發]行日期|[发發]行[时時]间|[发發]行[時时]間|出版|publication\s*date|published\s*date|published|release\s*date|year|刊行日|[发發]行日|出版年月|発売日|初版[发發]行日)$/i;
  const ISBN_REGEX =
    /^(ISBN(-10|-13)?|国际标准书号|國際標準書號|国際標準図書番号|international\s*standard\s*book\s*number)$/i;
  const SUBTITLE_REGEX = /^(副[标標]题|副[標标]題|副題|subtitle|サブタイトル)$/i;

  rows.forEach((row) => {
    const labelEl = row.querySelector('th.infobox-label, th');
    const dataEl = row.querySelector('td.infobox-data, td');

    if (!labelEl || !dataEl) return;

    // 清洗标签：去除空格、Unicode 空格与实体
    const label = (labelEl.textContent || '')
      .replace(/[\s\u00A0\u3000]+/g, ' ')
      .trim();

    // 清洗数据
    const data = (dataEl.textContent || '')
      .replace(/[\s\u00A0\u3000]+/g, ' ')
      .trim();

    if (!label || !data) return;

    if (AUTHOR_REGEX.test(label) && !info.author) {
      info.author = data;
      isBookInfobox = true;
    } else if (TRANSLATOR_REGEX.test(label) && !info.translator) {
      info.translator = data;
      isBookInfobox = true;
    } else if (PUBLISHER_REGEX.test(label) && !info.publisher) {
      info.publisher = data;
      isBookInfobox = true;
    } else if (YEAR_REGEX.test(label) && !info.year) {
      info.year = data;
      isBookInfobox = true;
    } else if (ISBN_REGEX.test(label) && !info.isbn) {
      info.isbn = data;
      isBookInfobox = true;
    } else if (SUBTITLE_REGEX.test(label) && !info.subtitle) {
      info.subtitle = data;
    }
  });

  // 如果识别为图书条目或具有核心图书特征，则返回
  if (info.title && (isBookInfobox || info.publisher || info.isbn || (info.author && info.year))) {
    return info;
  }

  return null;
};

export const mountWikipedia = (element: HTMLElement, root: ParentNode = document): boolean => {
  const heading = root.querySelector('#firstHeading, .firstHeading');
  if (heading) {
    heading.appendChild(element);
    return true;
  }

  const contentText = root.querySelector('#mw-content-text');
  if (contentText) {
    contentText.prepend(element);
    return true;
  }

  return false;
};

export const wikipediaAdapter: SiteAdapter = {
  name: 'wikipedia',
  match: (url: string) => /https?:\/\/[a-z0-9-]+\.wikipedia\.org\//i.test(url),
  parse: parseWikipedia,
  mount: (el) => mountWikipedia(el),
};
