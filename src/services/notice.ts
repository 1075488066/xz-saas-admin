export interface Notice {
  sysStoresysNoticeId: number;
  storesysNoticeTitle: string;
  storesysNoticeType: number;
  storesysNoticeContent: string;
  createDate: number;
  updateDate: number;
  openUser: number;
  isDel: number;
  storesysIsShow: number;
  storesysPageView: number;
}

export interface Result {
  total: number;
  list: Notice[];
}
export interface MainProductList {
  mainProductName: string;
  mainProductId: number;
}

export const sysProductIds = [
  { label: '智慧零售saas', value: 1 },
  { label: '内部运营平台', value: 2 },
];

export const storesysNoticeTypes = [
  { label: '产品动态', value: 1 },
  { label: '系统公告', value: 0 },
];
