export interface BookInfo {
  title: string;
  author?: string;
  publisher?: string;
  subtitle?: string;
  translator?: string;
  year?: string;
  isbn?: string;
}

export interface SiteAdapter {
  name: string;
  match: (url: string) => boolean;
  parse: (root?: ParentNode) => BookInfo | null;
  mount: (element: HTMLElement) => void;
}
