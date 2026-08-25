import type { BookInfo } from './types';

const MONTH_MAP: Record<string, string> = {
  january: '01', jan: '01',
  february: '02', feb: '02',
  march: '03', mar: '03',
  april: '04', apr: '04',
  may: '05',
  june: '06', jun: '06',
  july: '07', jul: '07',
  august: '08', aug: '08',
  september: '09', sep: '09', sept: '09',
  october: '10', oct: '10',
  november: '11', nov: '11',
  december: '12', dec: '12',
};

/**
 * 格式化作者名（支持简繁中文、英文、日文等）
 * 匹配国别符号（如 [、【、(、（）以及括号内容，并提取第一个作者名
 * 剔除引用标记（[1]、[note 1]）与常见后缀（著、译、主编等）
 */
export const formatAuthor = (author: string): string => {
  // 先去除维基百科引用类似 [1] [note 1]
  let cleaned = author.replace(/\[(?:[a-z\s]+)?\d+\]/gi, '').trim();

  // 匹配国别符号以及括号内容，提取第一个作者名
  const bracketPrefixRegex = /^(?:\[[^\]]+\]|【[^】]+】|\([^\)]+\)|（[^）]+）)\s*/;
  cleaned = cleaned.replace(bracketPrefixRegex, '').trim();

  // 分割多作者（按 /、，、,、\n、以及英文 and/&）
  const parts = cleaned.split(/(?:\s*[\/，,、\n]\s*|\s+and\s+|\s+&\s+)/i);
  let formattedAuthor = parts[0]?.trim() || '';

  // 删去 " 著"、" 译"、" 主编"、" 编著"、" 編" 等后缀
  const suffixRegex = /(\s*著|\s*译|\s*譯|\s*主编|\s*主編|\s*编著|\s*編著|\s*編|\s*著兼訳)$/;
  if (suffixRegex.test(formattedAuthor)) {
    formattedAuthor = formattedAuthor.replace(suffixRegex, '').trim();
  }

  return formattedAuthor;
};

/**
 * 格式化出版年（支持 2020年4月、2020-04-28、May 1967、April 26, 2012、2020 等）
 */
export const formatYear = (year: string): string => {
  // 去除引用标记如 [1] [note 1]
  const cleaned = year.replace(/\[(?:[a-z\s]+)?\d+\]/gi, '').trim();

  // 1. 匹配英文月份 + 年份（如 "May 1967", "April 26, 2012", "26 April 2012"）
  const enMonthMatch = cleaned.match(
    /(?:(\d{1,2})\s+)?([A-Za-z]+)(?:\s+(\d{1,2}),?)?\s+(\d{4})/
  );
  if (enMonthMatch) {
    const monthStr = (enMonthMatch[2] || '').toLowerCase();
    const yearStr = enMonthMatch[4];
    const monthNum = MONTH_MAP[monthStr];
    if (monthNum && yearStr) {
      return `${yearStr}-${monthNum}`;
    }
  }

  // 2. 匹配 YYYY-MM 或 YYYY年MM月 或 YYYY/MM 等
  const yearMonthMatch = cleaned.match(/(\d{4})[年\-\/\.]\s*(\d{1,2})/);
  if (yearMonthMatch) {
    const y = yearMonthMatch[1];
    const m = yearMonthMatch[2];
    return `${y}-${m.padStart(2, '0')}`;
  }

  // 3. 匹配单纯年份 YYYY
  const yearOnlyMatch = cleaned.match(/(\d{4})/);
  if (yearOnlyMatch) {
    return yearOnlyMatch[1];
  }

  return cleaned;
};

/**
 * 处理特定的出版社替换（支持简繁三联书店统一、清除杂质）
 */
export const formatPublisher = (publisher: string): string => {
  let cleaned = publisher.replace(/\[(?:[a-z\s]+)?\d+\]/gi, '').trim();

  // 取首个主要出版社（若包含换行或多个条目）
  const firstEntry = cleaned.split(/[\n,;]/)[0]?.trim() || cleaned;

  if (firstEntry.endsWith('三联书店') || firstEntry.endsWith('三聯書店')) {
    return '三联书店';
  }
  return firstEntry;
};

/**
 * 格式化 ISBN（去除横杠、前缀与杂质，保留纯 13 位或 10 位 ISBN）
 */
export const formatISBN = (isbn: string): string => {
  const cleaned = isbn
    .replace(/\[(?:[a-z\s]+)?\d+\]/gi, '')
    .replace(/ISBN\s*(?:-?1[03])?:?/i, '')
    .replace(/[-\s]/g, '')
    .trim();
  const match = cleaned.match(/(\d{13}|\d{12}[0-9Xx]|\d{10}|\d{9}[0-9Xx])/);
  return match ? match[0] : cleaned;
};

/**
 * 格式化书名（去除已有的书名号《》以及维基百科消歧义后缀如 (novel), (小说) 等）
 */
export const formatTitle = (title: string): string => {
  let cleaned = title.replace(/^《+|》+$/g, '').trim();
  // 去除常见消歧义后缀，如 "The Three-Body Problem (novel)", "百年孤独 (小说)"
  cleaned = cleaned.replace(
    /\s*(?:\(|（)(?:novel|book|novella|play|series|comics|manga|小说|小說|書籍|书籍|书|書|漫画|漫畫)(?:\)|）)$/i,
    ''
  ).trim();
  return cleaned;
};

/**
 * 生成规范化文件名
 * 格式：${author}《${title}》${translator}${publisher}${year}${isbn}
 */
export const generateFileName = (info: BookInfo): string => {
  const author = info.author ? formatAuthor(info.author) : '';
  const cleanTitle = formatTitle(info.title);
  const title = cleanTitle + (info.subtitle ? `：${info.subtitle.trim()}` : '');
  const translator = info.translator ? `${formatAuthor(info.translator)}译_` : '';
  const publisher = info.publisher ? formatPublisher(info.publisher) : '';
  const year = info.year ? `_${formatYear(info.year)}` : '';
  const isbn = info.isbn ? `[${formatISBN(info.isbn)}]` : '';
  return `${author}《${title}》${translator}${publisher}${year}${isbn}`;
};
