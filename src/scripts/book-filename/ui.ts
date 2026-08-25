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

/**
 * 创建轻量不醒目的文件名展示与复制 UI
 */
export const createFileNameDisplay = (fileName: string): HTMLElement => {
  const container = document.createElement('span');
  container.className = 'book-filename-container';

  const input = document.createElement('input');
  input.type = 'text';
  input.value = fileName;
  input.className = 'book-filename-input';
  input.title = '文件名（可直接编辑）';

  const span = document.createElement('span');
  span.className = 'book-filename-measure';
  document.body.appendChild(span);

  const adjustInputWidth = () => {
    span.style.fontFamily = getComputedStyle(input).fontFamily;
    span.style.fontSize = getComputedStyle(input).fontSize;
    span.textContent = input.value || ' ';
    input.style.width = `${span.offsetWidth + 2}px`;
  };

  requestAnimationFrame(adjustInputWidth);
  input.addEventListener('input', adjustInputWidth);

  const copyButton = document.createElement('button');
  copyButton.className = 'book-filename-copy-btn';
  copyButton.type = 'button';
  copyButton.title = '复制文件名';
  copyButton.innerHTML = COPY_ICON_SVG;

  let resetTimer: ReturnType<typeof setTimeout> | null = null;

  copyButton.addEventListener('click', () => {
    navigator.clipboard.writeText(input.value).then(() => {
      copyButton.innerHTML = CHECK_ICON_SVG;
      copyButton.classList.add('copied');
      copyButton.title = '已复制!';

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyButton.innerHTML = COPY_ICON_SVG;
        copyButton.classList.remove('copied');
        copyButton.title = '复制文件名';
      }, 1200);
    });
  });

  container.appendChild(input);
  container.appendChild(copyButton);

  return container;
};
