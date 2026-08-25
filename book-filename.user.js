// ==UserScript==
// @name         图书文件名生成
// @namespace    https://github.com/NanamiMio/UserScripts
// @version      0.2.1
// @author       Mio (with ChatGPT and DeepSeek)
// @description  在豆瓣图书与多语言维基百科条目页面提取图书信息并生成规范化文件名，便于电子书整理与重命名
// @license      GPL-3.0
// @icon         https://book.douban.com/favicon.ico
// @homepageURL  https://github.com/NanamiMio/UserScripts
// @supportURL   https://github.com/NanamiMio/UserScripts/issues
// @match        https://book.douban.com/subject/*
// @match        https://*.wikipedia.org/*
// @grant        GM_addStyle
// @run-at       document-start
// ==/UserScript==

(e=>{if(typeof GM_addStyle=="function"){GM_addStyle(e);return}const n=document.createElement("style");n.textContent=e,document.head.append(n)})(" .book-filename-container{display:inline-flex;align-items:center;float:right;margin-left:auto;margin-top:6px;max-width:65%;box-sizing:border-box;font-size:13px;font-weight:400;line-height:1.4;letter-spacing:normal;text-transform:none;opacity:.75;transition:opacity .2s ease;vertical-align:middle}.book-filename-container:hover,.book-filename-container:focus-within{opacity:1}.book-filename-input{border:none;background:transparent;padding:0;margin:0;white-space:nowrap;font-size:13px;font-weight:400;color:inherit;outline:none;font-family:inherit;cursor:text;text-align:right}.book-filename-measure{position:absolute;visibility:hidden;white-space:nowrap}.book-filename-copy-btn{border:none;background:none;cursor:pointer;padding:2px 4px;font-size:13px;color:inherit;opacity:.65;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;margin-left:5px;border-radius:3px;transition:opacity .15s ease,color .15s ease,transform .15s cubic-bezier(.175,.885,.32,1.275)}.book-filename-copy-btn:hover{opacity:1;background:#0000000d}.book-filename-copy-btn.copied{opacity:1;color:#00af89;transform:scale(1.2)} ");

(function () {
  'use strict';

  const MONTH_MAP = {
    january: "01",
    jan: "01",
    february: "02",
    feb: "02",
    march: "03",
    mar: "03",
    april: "04",
    apr: "04",
    may: "05",
    june: "06",
    jun: "06",
    july: "07",
    jul: "07",
    august: "08",
    aug: "08",
    september: "09",
    sep: "09",
    sept: "09",
    october: "10",
    oct: "10",
    november: "11",
    nov: "11",
    december: "12",
    dec: "12"
  };
  const formatAuthor = (author) => {
    var _a;
    let cleaned = author.replace(/\[(?:[a-z\s]+)?\d+\]/gi, "").trim();
    const bracketPrefixRegex = /^(?:\[[^\]]+\]|【[^】]+】|\([^\)]+\)|（[^）]+）)\s*/;
    cleaned = cleaned.replace(bracketPrefixRegex, "").trim();
    const parts = cleaned.split(/(?:\s*[\/，,、\n]\s*|\s+and\s+|\s+&\s+)/i);
    let formattedAuthor = ((_a = parts[0]) == null ? void 0 : _a.trim()) || "";
    const suffixRegex = /(\s*著|\s*译|\s*譯|\s*主编|\s*主編|\s*编著|\s*編著|\s*編|\s*著兼訳)$/;
    if (suffixRegex.test(formattedAuthor)) {
      formattedAuthor = formattedAuthor.replace(suffixRegex, "").trim();
    }
    return formattedAuthor;
  };
  const formatYear = (year) => {
    const cleaned = year.replace(/\[(?:[a-z\s]+)?\d+\]/gi, "").trim();
    const enMonthMatch = cleaned.match(
      /(?:(\d{1,2})\s+)?([A-Za-z]+)(?:\s+(\d{1,2}),?)?\s+(\d{4})/
    );
    if (enMonthMatch) {
      const monthStr = (enMonthMatch[2] || "").toLowerCase();
      const yearStr = enMonthMatch[4];
      const monthNum = MONTH_MAP[monthStr];
      if (monthNum && yearStr) {
        return `${yearStr}-${monthNum}`;
      }
    }
    const yearMonthMatch = cleaned.match(/(\d{4})[年\-\/\.]\s*(\d{1,2})/);
    if (yearMonthMatch) {
      const y = yearMonthMatch[1];
      const m = yearMonthMatch[2];
      return `${y}-${m.padStart(2, "0")}`;
    }
    const yearOnlyMatch = cleaned.match(/(\d{4})/);
    if (yearOnlyMatch) {
      return yearOnlyMatch[1];
    }
    return cleaned;
  };
  const formatPublisher = (publisher) => {
    var _a;
    let cleaned = publisher.replace(/\[(?:[a-z\s]+)?\d+\]/gi, "").trim();
    const firstEntry = ((_a = cleaned.split(/[\n,;]/)[0]) == null ? void 0 : _a.trim()) || cleaned;
    if (firstEntry.endsWith("三联书店") || firstEntry.endsWith("三聯書店")) {
      return "三联书店";
    }
    return firstEntry;
  };
  const formatISBN = (isbn) => {
    const cleaned = isbn.replace(/\[(?:[a-z\s]+)?\d+\]/gi, "").replace(/ISBN\s*(?:-?1[03])?:?/i, "").replace(/[-\s]/g, "").trim();
    const match = cleaned.match(/(\d{13}|\d{12}[0-9Xx]|\d{10}|\d{9}[0-9Xx])/);
    return match ? match[0] : cleaned;
  };
  const formatTitle = (title) => {
    let cleaned = title.replace(/^《+|》+$/g, "").trim();
    cleaned = cleaned.replace(
      /\s*(?:\(|（)(?:novel|book|novella|play|series|comics|manga|小说|小說|書籍|书籍|书|書|漫画|漫畫)(?:\)|）)$/i,
      ""
    ).trim();
    return cleaned;
  };
  const generateFileName = (info) => {
    const author = info.author ? formatAuthor(info.author) : "";
    const cleanTitle = formatTitle(info.title);
    const title = cleanTitle + (info.subtitle ? `：${info.subtitle.trim()}` : "");
    const translator = info.translator ? `${formatAuthor(info.translator)}译_` : "";
    const publisher = info.publisher ? formatPublisher(info.publisher) : "";
    const year = info.year ? `_${formatYear(info.year)}` : "";
    const isbn = info.isbn ? `[${formatISBN(info.isbn)}]` : "";
    return `${author}《${title}》${translator}${publisher}${year}${isbn}`;
  };
  const COPY_ICON_SVG = `
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>
`;
  const CHECK_ICON_SVG = `
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="20 6 9 17 4 12"></polyline>
</svg>
`;
  const createFileNameDisplay = (fileName) => {
    const container = document.createElement("span");
    container.className = "book-filename-container";
    const input = document.createElement("input");
    input.type = "text";
    input.value = fileName;
    input.className = "book-filename-input";
    input.title = "文件名（可直接编辑）";
    const span = document.createElement("span");
    span.className = "book-filename-measure";
    document.body.appendChild(span);
    const adjustInputWidth = () => {
      span.style.fontFamily = getComputedStyle(input).fontFamily;
      span.style.fontSize = getComputedStyle(input).fontSize;
      span.textContent = input.value || " ";
      input.style.width = `${span.offsetWidth + 2}px`;
    };
    requestAnimationFrame(adjustInputWidth);
    input.addEventListener("input", adjustInputWidth);
    const copyButton = document.createElement("button");
    copyButton.className = "book-filename-copy-btn";
    copyButton.type = "button";
    copyButton.title = "复制文件名";
    copyButton.innerHTML = COPY_ICON_SVG;
    let resetTimer = null;
    copyButton.addEventListener("click", () => {
      navigator.clipboard.writeText(input.value).then(() => {
        copyButton.innerHTML = CHECK_ICON_SVG;
        copyButton.classList.add("copied");
        copyButton.title = "已复制!";
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyButton.innerHTML = COPY_ICON_SVG;
          copyButton.classList.remove("copied");
          copyButton.title = "复制文件名";
        }, 1200);
      });
    });
    container.appendChild(input);
    container.appendChild(copyButton);
    return container;
  };
  const parseDouban = (root = document) => {
    var _a;
    const infoDiv = root.querySelector("#info");
    if (!infoDiv) return null;
    const info = { title: "" };
    const nodes = infoDiv.childNodes;
    let currentLine = "";
    const lines = [];
    nodes.forEach((node) => {
      if (node.nodeName === "BR") {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = "";
        }
      } else if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE) {
        currentLine += (node.textContent || "").replace(/\s+/g, " ").trim();
      }
    });
    if (currentLine) {
      lines.push(currentLine);
    }
    const keyMap = {
      "作者": "author",
      "出版社": "publisher",
      "副标题": "subtitle",
      "译者": "translator",
      "出版年": "year",
      "ISBN": "isbn"
    };
    lines.forEach((line) => {
      for (const [key, prop] of Object.entries(keyMap)) {
        if (line.startsWith(key)) {
          info[prop] = line.replace(`${key}:`, "").trim();
          break;
        }
      }
    });
    const titleElement = root.querySelector("h1 span");
    info.title = ((_a = titleElement == null ? void 0 : titleElement.textContent) == null ? void 0 : _a.trim()) || "";
    return info.title ? info : null;
  };
  const mountDouban = (element, root = document) => {
    const titleSpan = root.querySelector('h1 span[property="v:itemreviewed"], h1 span');
    if (titleSpan && titleSpan.parentNode) {
      titleSpan.parentNode.insertBefore(element, titleSpan.nextSibling);
      return true;
    }
    const h1 = root.querySelector("h1");
    if (h1) {
      const clearDiv = h1.querySelector(".clear");
      if (clearDiv) {
        h1.insertBefore(element, clearDiv);
      } else {
        h1.appendChild(element);
      }
      return true;
    }
    const subjectWrap = root.querySelector(".subjectwrap");
    if (subjectWrap) {
      subjectWrap.appendChild(element);
      return true;
    }
    return false;
  };
  const doubanAdapter = {
    name: "douban",
    match: (url) => /book\.douban\.com\/subject\/\d+/.test(url),
    parse: parseDouban,
    mount: (el) => mountDouban(el)
  };
  const parseWikipedia = (root = document) => {
    var _a, _b, _c;
    const infobox = root.querySelector("table.infobox, .infobox");
    if (!infobox) return null;
    const info = { title: "" };
    const captionTitle = infobox.querySelector("caption.infobox-title, .infobox-title");
    const infoboxAbove = infobox.querySelector("th.infobox-above, .infobox-above");
    const heading = root.querySelector("#firstHeading, .firstHeading");
    if ((_a = captionTitle == null ? void 0 : captionTitle.textContent) == null ? void 0 : _a.trim()) {
      info.title = captionTitle.textContent.trim();
    } else if ((_b = infoboxAbove == null ? void 0 : infoboxAbove.textContent) == null ? void 0 : _b.trim()) {
      info.title = infoboxAbove.textContent.trim();
    } else if ((_c = heading == null ? void 0 : heading.textContent) == null ? void 0 : _c.trim()) {
      info.title = heading.textContent.trim();
    }
    const coinsSpan = infobox.querySelector("span.Z3988");
    if (coinsSpan) {
      const titleAttr = coinsSpan.getAttribute("title") || "";
      const params = new URLSearchParams(titleAttr);
      if (params.get("rft.btitle") && !info.title) {
        info.title = params.get("rft.btitle") || "";
      }
      if (params.get("rft.author") && !info.author) {
        info.author = params.get("rft.author") || "";
      }
      if (params.get("rft.pub") && !info.publisher) {
        info.publisher = params.get("rft.pub") || "";
      }
      if (params.get("rft.date") && !info.year) {
        info.year = params.get("rft.date") || "";
      }
      if (params.get("rft.isbn") && !info.isbn) {
        info.isbn = params.get("rft.isbn") || "";
      }
    }
    const rows = infobox.querySelectorAll("tr");
    let isBookInfobox = Boolean(coinsSpan);
    const AUTHOR_REGEX = /^(作者|著者|原著|編者|编者|author(s)?|written\s*by|writers?)$/i;
    const TRANSLATOR_REGEX = /^(译者|譯者|翻译|翻譯|translator(s)?|translated\s*by|訳者|日本語訳)$/i;
    const PUBLISHER_REGEX = /^(出版[机機]构|出版[機机]構|出版社|出版商|[发發]行商|出版者|出版公司|[发發]行公司|publisher(s)?|published\s*by|[发發]行所|発売元|出版元)$/i;
    const YEAR_REGEX = /^(出版[时時]间|出版[時时]间|出版[時时]間|出版日期|出版年份|出版年|[发發]行日期|[发發]行[时時]间|[发發]行[時时]間|出版|publication\s*date|published\s*date|published|release\s*date|year|刊行日|[发發]行日|出版年月|発売日|初版[发發]行日)$/i;
    const ISBN_REGEX = /^(ISBN(-10|-13)?|国际标准书号|國際標準書號|国際標準図書番号|international\s*standard\s*book\s*number)$/i;
    const SUBTITLE_REGEX = /^(副[标標]题|副[標标]題|副題|subtitle|サブタイトル)$/i;
    rows.forEach((row) => {
      const labelEl = row.querySelector("th.infobox-label, th");
      const dataEl = row.querySelector("td.infobox-data, td");
      if (!labelEl || !dataEl) return;
      const label = (labelEl.textContent || "").replace(/[\s\u00A0\u3000]+/g, " ").trim();
      const data = (dataEl.textContent || "").replace(/[\s\u00A0\u3000]+/g, " ").trim();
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
    if (info.title && (isBookInfobox || info.publisher || info.isbn || info.author && info.year)) {
      return info;
    }
    return null;
  };
  const mountWikipedia = (element, root = document) => {
    const heading = root.querySelector("#firstHeading, .firstHeading");
    if (heading) {
      heading.appendChild(element);
      return true;
    }
    const contentText = root.querySelector("#mw-content-text");
    if (contentText) {
      contentText.prepend(element);
      return true;
    }
    return false;
  };
  const wikipediaAdapter = {
    name: "wikipedia",
    match: (url) => /https?:\/\/[a-z0-9-]+\.wikipedia\.org\//i.test(url),
    parse: parseWikipedia,
    mount: (el) => mountWikipedia(el)
  };
  const adapters = [doubanAdapter, wikipediaAdapter];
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
    if (tryExecute()) return;
    const observer = new MutationObserver(() => {
      if (tryExecute()) {
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        tryExecute();
      });
    }
  };
  init();

})();