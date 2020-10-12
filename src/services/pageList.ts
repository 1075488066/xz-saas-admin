import { get, post } from '@/utils/request';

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
  pageId: number;
  inWhiteList: number;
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
export const findSysFrontPagePage = ({ current, pageSize }: TableListPagination,
  formData: FindPageListParams) => {
  return get('/saasoperation/sysFrontPage/findSysFrontPagePage', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then(res => {
    return {
      total: res.data.total,
      list: res.data.records,
    }
  });
}

// 删除
export const deletePage = (params: PageIdParams) => post('/saasoperation/sysFrontPage/deleteSysFrontPage', params)

// 设置白名单
export const updatePageStatus = (params: UpdatePageStatusParams) => post('/saasoperation/sysFrontPage/updateSysFrontPageWhite', params)

// 添加
export const addPage = (params: AddPageParams) => post('/saasoperation/sysFrontPage/addSysFrontPage', params)

// 修改
export const updatePage = (params: UpdatePageParams) => post('/saasoperation/sysFrontPage/updateSysFrontPage', params)


// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
}


export const pageStatusList = [
  {
    id: 0,
    name: '不是',
  },
  {
    id: 1,
    name: '是'
  }
]