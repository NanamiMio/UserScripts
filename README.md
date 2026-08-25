# UserScripts

个人的油猴（Userscript）脚本合集仓库，采用现代前端工程化方案（Vite + `vite-plugin-monkey` + TypeScript）构建。

---

## 📁 目录结构

```text
UserScripts/
├── src/
│   ├── shared/                              # 跨脚本共享公共库与工具函数
│   │   └── utils.ts
│   └── scripts/                             # 脚本合集目录（每个脚本为一个独立子模块）
│       └── book-filename/                   # 图书文件名生成脚本 (豆瓣 / 维基百科)
│           ├── meta.ts                      # 油猴元数据 (MonkeyUserScript 配置)
│           ├── main.ts                      # 脚本入口 (多站点分发)
│           ├── types.ts                     # 类型定义与 SiteAdapter 接口
│           ├── formatters.ts                # 纯函数文件名与元数据清洗
│           ├── formatters.test.ts           # 格式化单元测试
│           ├── parsers/                     # 各站点解析器
│           │   ├── douban.ts                # 豆瓣图书解析与挂载
│           │   ├── wikipedia.ts             # 维基百科 Infobox 解析与挂载
│           │   └── wikipedia.test.ts        # 维基百科解析测试
│           ├── ui.ts                        # UI 交互组件
│           └── style.css                    # 脚本样式
├── scripts/                                 # 构建与开发自动化脚本
│   ├── build-all.ts                         # 扫描并批量构建所有脚本
│   └── dev-runner.ts                        # 交互式/参数化开发调试服务
├── dist/                                    # 构建产物目录
│   └── book-filename.user.js                # 生成的 .user.js
├── vite.config.ts
├── package.json
└── tsconfig.json
```

---

## 📦 已包含脚本

### 1. 图书文件名生成 (`book-filename`)
- **匹配网址**:
  - `https://book.douban.com/subject/*` (豆瓣图书)
  - `https://*.wikipedia.org/wiki/*`、`https://*.wikipedia.org/zh*/*` (维基百科条目)
- **功能**:
  - 自动提取书名、作者、译者、出版社、出版年份、ISBN 等信息。
  - 生成标准格式文件名（例如 `杨双子《台湾漫游录》春山出版_2020[9789869866262]`）。
  - 在页面标题下方/图书信息区展示自适应输入框与一键复制按钮。

---

## 🛠️ 开发与构建

本项目推荐使用 [pnpm](https://pnpm.io/) 作为包管理器。

### 安装依赖

```bash
pnpm install
```

### 本地开发调试

启动指定脚本的本地开发热重载（HMR）服务器：

```bash
# 调试图书文件名脚本
pnpm dev book-filename

# 或直接运行（未指定时默认运行第一个脚本）
pnpm dev
```

### 全量打包构建

自动扫描 `src/scripts/` 下的所有脚本，批量打包输出到 `dist/*.user.js`：

```bash
pnpm build
```

### 单脚本打包构建

```bash
TARGET_SCRIPT=book-filename pnpm build:single
```

### 运行自动化测试

```bash
pnpm test
```

### 类型检查

```bash
pnpm type-check
```

---

## ➕ 如何添加新脚本

在 `src/scripts/` 下新建目录（如 `src/scripts/my-script/`）：

1. **`meta.ts`**: 定义油猴元数据（如 name, match, icon 等）
   ```ts
   import type { MonkeyUserScript } from 'vite-plugin-monkey';

   export const meta: MonkeyUserScript = {
     name: '我的新脚本',
     namespace: 'https://github.com/NanamiMio/UserScripts',
     version: '0.1.0',
     match: ['https://example.com/*'],
     'run-at': 'document-end',
   };

   export default meta;
   ```
2. **`main.ts`**: 编写脚本入口逻辑
3. 运行 `pnpm dev my-script` 进行调试，或运行 `pnpm build` 进行打包。构建系统会自动识别新脚本！

---

## 📄 开源许可

[GPL-3.0 License](LICENSE)
