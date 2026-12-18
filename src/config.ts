import type { SocialLink } from './types/blog';

export const siteConfig = {
  domain: 'https://www.yujok.com/',
  title: 'yujok',
  tagline: '记录算法、代码、书页与偶得之光。',
  launchDate: '2026-02-16',
  license: 'CC BY-NC-SA 4.0',
  author: {
    name: 'yujok',
    avatar: '/avatar.jpg',
    bio: '自由之风永远吹拂',
    role: '人工智能探索者 · 文学与哲学读者 · 潍坊学院',
  },
  bangumi: {
    username: 'yujok',
    motto: '对魔女而言二次元是最好的消遣',
  },
  links: [
    { label: 'GitHub', url: 'https://github.com/yx-l147', handle: '@yx-l147' },
    { label: 'Bilibili', url: 'https://space.bilibili.com/1161145063', handle: 'yujok' },
    { label: 'X', url: 'https://x.com/Yujoker6', handle: '@Yujoker6' },
    { label: 'Email', url: 'mailto:yujok@proton.me', handle: 'yujok@proton.me' },
  ] as SocialLink[],
};

export interface WalineSiteConfig {
  enable: boolean;
  serverURL: string;
  pageSize: number;
  requiredMeta: ('nick' | 'mail' | 'link')[];
  commentSorting: 'latest' | 'oldest' | 'hottest';
}

export const walineConfig: WalineSiteConfig = {
  enable: true,
  serverURL: 'https://comment.yujok.com',
  pageSize: 10,
  requiredMeta: ['nick', 'mail'],
  commentSorting: 'latest',
};

export interface NavItem {
  to: string;
  label: string;
  title: string;
  ratio: string;
  pq: [number, number];
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '首页', title: '首页 · 最新书写与生活切片', ratio: '1:1', pq: [1, 1] },
  { to: '/posts', label: '文章', title: '长文随笔、技术札记与专题目录', ratio: '9:8', pq: [9, 8] },
  { to: '/thoughts', label: '偶得', title: '安静单栏短思随笔流', ratio: '5:4', pq: [5, 4] },
  { to: '/book', label: '读书', title: '微信读书藏书、热力图与书评', ratio: '4:3', pq: [4, 3] },
  { to: '/archive', label: '归档', title: '全站书写总目录与标签检索', ratio: '3:2', pq: [3, 2] },
  { to: '/schedule', label: '课表', title: '学期课程表', ratio: '5:3', pq: [5, 3] },
  { to: '/about', label: '关于', title: '关于 yujok 与订阅方式', ratio: '2:1', pq: [2, 1] },
];
