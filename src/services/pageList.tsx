import { fetchGet, fetchPost, get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { PageParams, PageRes } from './public';

export interface TableListItem {
  pageId: number;
  pageName: string;
  pagePath: string;
  mainProductId: string;
  inWhiteList: number;
  operUserName: string;
  updateDate: number;
}

export interface TableListPagination {
  pageSize: number;
  current: number;
}

export interface TableListData {
  list: TableListItem[];
  pagination: Partial<TableListPagination>;
}

export interface FindPageListParams {
  pageKey: string;
  inWhiteList: number;
  mainProductId: string;
}
export interface PageIdParams {
  pageId: number;
}

export interface UpdatePageStatusParams {
  pageconfigDataId: number;
  inWritelist: number;
}

export interface AddPageParams {
  pageName: string;
  pagePath: string;
  mainProductId: number;
  inWhiteList: number;
}

export interface UpdatePageParams extends AddPageParams {
  pageId: number;
}

// 表格
export const findSysFrontPagePage = (
  { current, pageSize }: TableListPagination,
  formData: FindPageListParams,
) => {
  return get('/saasoperation/sysFrontPage/findSysFrontPagePage', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then((res) => {
    return {
      total: res.data.total,
      list: res.data.records,
    };
  });
};

// 删除
export const deletePage = (params: PageIdParams) =>
  post('/saasoperation/sysFrontPage/deleteSysFrontPage', params);

export interface UpdateSysPageDataIsTestParams {
  pageconfigDataId: number;
  isTest: number;
}
// 设置是否测试
export const updateSysPageDataIsTest = (params: UpdateSysPageDataIsTestParams) =>
  fetchPost('/saasoperation/sysPageconfigData/updateSysPageDataIsTest', params);

// 设置白名单
export const updatePageStatus = (params: UpdatePageStatusParams) =>
  fetchPost('/saasoperation/sysPageconfigData/updateSysPageconfigData', params);

// 添加
export const addPage = (params: AddPageParams) =>
  post('/saasoperation/sysFrontPage/addSysFrontPage', params);

// 修改
export const updatePage = (params: UpdatePageParams) =>
  post('/saasoperation/sysFrontPage/updateSysFrontPage', params);

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
};

export const pageStatusList = [
  {
    id: 0,
    name: '不是',
  },
  {
    id: 1,
    name: '是',
  },
];

export const showSelectedList = [
  {
    id: 0,
    name: '否',
  },
  {
    id: 1,
    name: '是',
  },
];

export interface PageListQueryForm {
  /** 搜索关键字 */
  key?: string;
  /** 主产品id */
  mainProductId?: number;
  /** 子产品id */
  subProductId?: number;
  /** 是否白名单 0否 1是 */
  inWritelist?: 0 | 1;
  /** 是否展示已选择 0否 1是（默认值0） */
  isShowSelected?: 0 | 1;
}

export interface PageListQueryFormWithPageParams extends PageListQueryForm, PageParams {}

export interface PageListItem {
  /** id */
  pageconfigDataId: number;
  /** 主产品id */
  mainProductId: number;
  /** 主产品名称 */
  mainProductName: string;
  /** 页面名称 */
  pageconfigDataName: string;
  /** 页面识别码 */
  pageconfigDataWord: string;
  /** 页面路径 */
  pageconfigPath: string;
  /** 是否白名单 */
  inWritelist: number;
  /** 使用场所 */
  useSubProductNames: string;
  /** 创建时间 */
  createDate: number;
  /** 修改时间 */
  updateDate: number;
}

// 查询页面列表
export const findSysPageconfigDataPage = (params: PageListQueryFormWithPageParams) =>
  fetchGet<PageRes<PageListItem>>(
    '/saasoperation/sysPageconfigData/findSysPageconfigDataPage',
    params,
  );

export const findSysPageconfigDataPageForTable = (
  { current, pageSize }: PaginatedParams[0],
  formData: PageListQueryForm,
) => {
  return findSysPageconfigDataPage({ currentPage: current, pageSize, ...formData }).then((res) => {
    return {
      total: res.data.total,
      list: res.data.records,
    };
  });
};

/** 主产品信息 */
export interface MainProduct {
  mainProductId: number;
  mainProductName: string;
}

/** 查询主产品列表 */
export const findSysMainProductListNew = () => {
  return fetchGet<MainProduct[]>('/saasoperation/sysMainProduct/findSysMainProductList');
};
