/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect } from 'vitest';
import { parseWikipedia } from './wikipedia';
import { generateFileName } from '../formatters';

describe('parseWikipedia', () => {
  it('should parse book info from Simplified Chinese Wikipedia (zh-cn 台湾漫游录)', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <h1 id="firstHeading">臺灣漫遊錄</h1>
      <table class="infobox vcard">
        <tbody>
          <tr><th colspan="2" class="infobox-above">台湾漫游录</th></tr>
          <tr><th scope="row" class="infobox-label">作者</th><td class="infobox-data"><a href="/wiki/%E6%A5%8A%E5%8F%8C%E5%AD%90">杨双子</a></td></tr>
          <tr><th scope="row" class="infobox-label">出版机构</th><td class="infobox-data">春山出版</td></tr>
          <tr><th scope="row" class="infobox-label">出版时间</th><td class="infobox-data">2020年</td></tr>
          <tr><th scope="row" class="infobox-label">ISBN</th><td class="infobox-data"><span class="value"><a href="/wiki/Special:BookSources/9789869866262">9789869866262</a></span></td></tr>
        </tbody>
      </table>
    `;

    const info = parseWikipedia(container);
    expect(info).not.toBeNull();
    expect(info?.title).toBe('台湾漫游录');
    expect(info?.author).toBe('杨双子');
    expect(info?.publisher).toBe('春山出版');
    expect(info?.year).toBe('2020年');
    expect(info?.isbn).toBe('9789869866262');

    if (info) {
      const fileName = generateFileName(info);
      expect(fileName).toBe('杨双子《台湾漫游录》春山出版_2020[9789869866262]');
    }
  });

  it('should parse book info from Traditional Chinese Wikipedia (zh-tw 臺灣漫遊錄)', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <h1 id="firstHeading">臺灣漫遊錄</h1>
      <table class="infobox vcard">
        <tbody>
          <tr><th colspan="2" class="infobox-above">臺灣漫遊錄</th></tr>
          <tr><th scope="row" class="infobox-label">作者</th><td class="infobox-data"><a href="/wiki/%E6%A5%8A%E5%8F%8C%E5%AD%90" title="楊双子">楊双子</a></td></tr>
          <tr><th scope="row" class="infobox-label">語言</th><td class="infobox-data">中文</td></tr>
          <tr><th scope="row" class="infobox-label">出版機構</th><td class="infobox-data">春山出版</td></tr>
          <tr><th scope="row" class="infobox-label">出版時間</th><td class="infobox-data">2020年</td></tr>
          <tr><th scope="row" class="infobox-label">國際標準書號</th><td class="infobox-data"><span class="value">9789869866262</span></td></tr>
        </tbody>
      </table>
    `;

    const info = parseWikipedia(container);
    expect(info).not.toBeNull();
    expect(info?.title).toBe('臺灣漫遊錄');
    expect(info?.author).toBe('楊双子');
    expect(info?.publisher).toBe('春山出版');
    expect(info?.year).toBe('2020年');
    expect(info?.isbn).toBe('9789869866262');

    if (info) {
      const fileName = generateFileName(info);
      expect(fileName).toBe('楊双子《臺灣漫遊錄》春山出版_2020[9789869866262]');
    }
  });

  it('should parse book info from English Wikipedia (One Hundred Years of Solitude)', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <h1 id="firstHeading">One Hundred Years of Solitude</h1>
      <table class="infobox ib-book vcard">
        <caption class="infobox-title">One Hundred Years of Solitude</caption>
        <tbody>
          <tr><th scope="row" class="infobox-label">Author</th><td class="infobox-data">Gabriel García Márquez</td></tr>
          <tr><th scope="row" class="infobox-label">Translator</th><td class="infobox-data">Gregory Rabassa</td></tr>
          <tr><th scope="row" class="infobox-label">Publisher</th><td class="infobox-data">Editorial Sudamericana</td></tr>
          <tr><th scope="row" class="infobox-label">Publication date</th><td class="infobox-data">May 1967</td></tr>
          <tr><th scope="row" class="infobox-label">ISBN</th><td class="infobox-data">978-0-06-088328-7</td></tr>
        </tbody>
      </table>
    `;

    const info = parseWikipedia(container);
    expect(info).not.toBeNull();
    expect(info?.title).toBe('One Hundred Years of Solitude');
    expect(info?.author).toBe('Gabriel García Márquez');
    expect(info?.translator).toBe('Gregory Rabassa');
    expect(info?.publisher).toBe('Editorial Sudamericana');
    expect(info?.year).toBe('May 1967');
    expect(info?.isbn).toBe('978-0-06-088328-7');

    if (info) {
      const fileName = generateFileName(info);
      expect(fileName).toBe(
        'Gabriel García Márquez《One Hundred Years of Solitude》Gregory Rabassa译_Editorial Sudamericana_1967-05[9780060883287]'
      );
    }
  });

  it('should parse book info from Japanese Wikipedia (容疑者Xの献身)', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <h1 id="firstHeading">容疑者Xの献身</h1>
      <table class="infobox">
        <tbody>
          <tr><th colspan="2" class="infobox-above">容疑者Xの献身</th></tr>
          <tr><th scope="row" class="infobox-label">著者</th><td class="infobox-data">東野圭吾</td></tr>
          <tr><th scope="row" class="infobox-label">出版社</th><td class="infobox-data">文藝春秋</td></tr>
          <tr><th scope="row" class="infobox-label">刊行日</th><td class="infobox-data">2005年8月</td></tr>
          <tr><th scope="row" class="infobox-label">ISBN</th><td class="infobox-data">4-16-323860-3</td></tr>
        </tbody>
      </table>
    `;

    const info = parseWikipedia(container);
    expect(info).not.toBeNull();
    expect(info?.title).toBe('容疑者Xの献身');
    expect(info?.author).toBe('東野圭吾');
    expect(info?.publisher).toBe('文藝春秋');
    expect(info?.year).toBe('2005年8月');

    if (info) {
      const fileName = generateFileName(info);
      expect(fileName).toBe('東野圭吾《容疑者Xの献身》文藝春秋_2005-08[4163238603]');
    }
  });

  it('should return null when not a book infobox', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <h1 id="firstHeading">台北市</h1>
      <table class="infobox">
        <tbody>
          <tr><th class="infobox-label">国家</th><td class="infobox-data">中华民国</td></tr>
        </tbody>
      </table>
    `;

    const info = parseWikipedia(container);
    expect(info).toBeNull();
  });
});
