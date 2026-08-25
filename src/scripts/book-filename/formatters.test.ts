import { describe, it, expect } from 'vitest';
import {
  formatAuthor,
  formatYear,
  formatPublisher,
  formatISBN,
  formatTitle,
  generateFileName,
} from './formatters';

describe('formatAuthor', () => {
  it('should remove bracketed country prefixes', () => {
    expect(formatAuthor('[美] 史蒂夫·乔布斯')).toBe('史蒂夫·乔布斯');
    expect(formatAuthor('【日】东野圭吾')).toBe('东野圭吾');
    expect(formatAuthor('(英) 阿瑟·柯南·道尔')).toBe('阿瑟·柯南·道尔');
    expect(formatAuthor('（法）雨果')).toBe('雨果');
  });

  it('should remove author suffix labels', () => {
    expect(formatAuthor('钱锺书 著')).toBe('钱锺书');
    expect(formatAuthor('罗念生 译')).toBe('罗念生');
    expect(formatAuthor('李敬泽 主编')).toBe('李敬泽');
    expect(formatAuthor('楊双子 著')).toBe('楊双子');
    expect(formatAuthor('杨双子')).toBe('杨双子');
  });

  it('should remove wikipedia citation numbers', () => {
    expect(formatAuthor('杨双子[1]')).toBe('杨双子');
    expect(formatAuthor('Gabriel García Márquez[note 1]')).toBe('Gabriel García Márquez');
  });

  it('should extract first author if multiple separated by slash, comma, or punctuation', () => {
    expect(formatAuthor('[美] 肯·克里平 / [美] 考特尼·阿姆斯特朗')).toBe('肯·克里平');
    expect(formatAuthor('鲁迅，周作人')).toBe('鲁迅');
    expect(formatAuthor('青山刚昌、天野明')).toBe('青山刚昌');
    expect(formatAuthor('Neil Gaiman and Terry Pratchett')).toBe('Neil Gaiman');
  });
});

describe('formatYear', () => {
  it('should format Chinese dates (e.g. 2020年, 2020年4月)', () => {
    expect(formatYear('2020年')).toBe('2020');
    expect(formatYear('2020年4月')).toBe('2020-04');
    expect(formatYear('2020年04月28日')).toBe('2020-04');
  });

  it('should format English dates (e.g. May 1967, April 26, 2012, 1970)', () => {
    expect(formatYear('May 1967')).toBe('1967-05');
    expect(formatYear('April 26, 2012')).toBe('2012-04');
    expect(formatYear('26 April 2012')).toBe('2012-04');
    expect(formatYear('1970')).toBe('1970');
  });

  it('should format hyphenated dates (e.g. 2023-5, 2023-05-12)', () => {
    expect(formatYear('2023-5')).toBe('2023-05');
    expect(formatYear('2023-05')).toBe('2023-05');
    expect(formatYear('2023-05-12')).toBe('2023-05');
  });

  it('should clean citation brackets in year', () => {
    expect(formatYear('2020年[2]')).toBe('2020');
  });
});

describe('formatPublisher', () => {
  it('should unify Sanlian bookstore publisher name in simplified and traditional Chinese', () => {
    expect(formatPublisher('生活·读书·新知三联书店')).toBe('三联书店');
    expect(formatPublisher('三联书店')).toBe('三联书店');
    expect(formatPublisher('三聯書店')).toBe('三联书店');
  });

  it('should preserve other publisher names and clean citations', () => {
    expect(formatPublisher('春山出版[1]')).toBe('春山出版');
    expect(formatPublisher('人民文学出版社')).toBe('人民文学出版社');
    expect(formatPublisher('Editorial Sudamericana, Harper & Row')).toBe('Editorial Sudamericana');
  });
});

describe('formatISBN', () => {
  it('should clean hyphens and prefix from ISBN', () => {
    expect(formatISBN('978-986-98662-6-2')).toBe('9789869866262');
    expect(formatISBN('ISBN 9789869866262')).toBe('9789869866262');
    expect(formatISBN('ISBN-13: 978-0-06-088328-7')).toBe('9780060883287');
    expect(formatISBN('9789869866262[1]')).toBe('9789869866262');
  });
});

describe('formatTitle', () => {
  it('should strip existing book brackets and disambiguation suffixes', () => {
    expect(formatTitle('《臺灣漫遊錄》')).toBe('臺灣漫遊錄');
    expect(formatTitle('百年孤独')).toBe('百年孤独');
    expect(formatTitle('The Three-Body Problem (novel)')).toBe('The Three-Body Problem');
    expect(formatTitle('三体 (小说)')).toBe('三体');
  });
});

describe('generateFileName', () => {
  it('should generate standard filename for Douban book info', () => {
    const fileName = generateFileName({
      title: '百年孤独',
      subtitle: '50周年纪念版',
      author: '[哥伦比亚] 加西亚·马尔克斯 著',
      translator: '范晔 译',
      publisher: '南海出版公司',
      year: '2017-8',
      isbn: '9787544291170',
    });
    expect(fileName).toBe('加西亚·马尔克斯《百年孤独：50周年纪念版》范晔译_南海出版公司_2017-08[9787544291170]');
  });

  it('should generate standard filename for Wikipedia book info in Traditional Chinese (臺灣漫遊錄)', () => {
    const fileName = generateFileName({
      title: '臺灣漫遊錄',
      author: '楊双子',
      publisher: '春山出版',
      year: '2020年',
      isbn: '9789869866262',
    });
    expect(fileName).toBe('楊双子《臺灣漫遊錄》春山出版_2020[9789869866262]');
  });

  it('should generate standard filename for English Wikipedia book info (One Hundred Years of Solitude)', () => {
    const fileName = generateFileName({
      title: 'One Hundred Years of Solitude (novel)',
      author: 'Gabriel García Márquez',
      translator: 'Gregory Rabassa',
      publisher: 'Editorial Sudamericana',
      year: 'May 1967',
      isbn: '978-0-06-088328-7',
    });
    expect(fileName).toBe(
      'Gabriel García Márquez《One Hundred Years of Solitude》Gregory Rabassa译_Editorial Sudamericana_1967-05[9780060883287]'
    );
  });
});
