import { request } from 'umi';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
export interface FindSysSubProductPageParams {
  subProductName?: string;
}

export interface AddSysSubProductParams {
  mainProductId: number;
  subProductName: string;
  subProductAbbr: string;
  subProductIcon: string;
  subProductIntro: string;
  subProductOption: number;
  subProductDependent: number;
}

export interface SubProductIdParams {
  subProductId: number;
}
export interface TableListItem {
  subProductId: number;
  mainProductName: number;
  subProductName: string;
  subProductAbbr: string;
  subProductIcon: string,
  subProductIntro: string,
  subProductOption: number,
  subProductDependentName: string
}

interface UpdateSysSubProductParams extends AddSysSubProductParams, SubProductIdParams {
}

interface DeleteSysSubProductParams extends SubProductIdParams {
}



// 子产品分页查询
export const findSysSubProductPage = ({ current, pageSize }: PaginatedParams[0],
  formData: FindSysSubProductPageParams) => {
  return request('/system/sysSubProduct/findSysSubProductPage', {
    method: 'GET',
    params: {
      currentPage: current,
      pageSize,
      ...formData,
    },
  }).then(res => {
    return {
      total: res.data.total,
      list: res.data.records,
    }
  });
}

// 子产品添加
export const addSysSubProduct = (params: AddSysSubProductParams) => {
  return request('/system/sysSubProduct/addSysSubProduct', {
    method: 'POST',
    data: params,
  });
}

// 子产品修改
export const updateSysSubProduct = (params: UpdateSysSubProductParams) => {
  return request('/system/sysSubProduct/updateSysSubProduct', {
    method: 'POST',
    data: params,
  });
}

// 子产品删除
export const deleteSysSubProduct = (params: DeleteSysSubProductParams) => {
  return request('/system/sysSubProduct/deleteSysSubProduct', {
    method: 'POST',
    data: params,
  });
}

// 查询子产品列表
export const findSysSubProductList = () => {
  return request('/system/sysSubProduct/findSysSubProductList', {
    method: 'GET',
    data: {},
  });
}

// 子主产品ID查询
export const findSysSubProductById = (params: SubProductIdParams) => {
  return request('/system/sysSubProduct/findSysSubProductById', {
    method: 'GET',
    params: params,
  });
}