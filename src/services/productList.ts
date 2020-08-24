import { request } from 'umi';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
export interface FindSysMainProductPageParams {
  mainProductName?: string;
}

export interface AddSysMainProductParams {
  productAppTypeId: number;
  mainProductName: string;
  mainProductIcon: string;
  mainProductWord: string;
  mainProductIntro: string;
}

export interface MainProductIdParams {
  mainProductId: number;
}
export interface TableListItem {
  mainProductId: number,
  mainProductName: string,
  mainProductIcon: string,
  productAppTypeName: string,
  mainProductWord: string,
  mainProductIntro: string
}

interface UpdateSysMainProductParams extends AddSysMainProductParams, MainProductIdParams {
}

interface DeleteSysMainProductParams extends MainProductIdParams {
}



// 系统主产品分页查询
export const findSysMainProductPage = ({ current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductPageParams) => {
  return request('/system/sysMainProduct/findSysMainProductPage', {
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

// 系统主产品添加
export const addSysMainProduct = (params: AddSysMainProductParams) => {
  return request('/system/sysMainProduct/addSysMainProduct', {
    method: 'POST',
    data: params,
  });
}

// 系统主产品修改
export const updateSysMainProduct = (params: UpdateSysMainProductParams) => {
  return request('/system/sysMainProduct/updateSysMainProduct', {
    method: 'POST',
    data: params,
  });
}

// 系统主产品删除
export const deleteSysMainProduct = (params: DeleteSysMainProductParams) => {
  return request('/system/sysMainProduct/deleteSysMainProduct', {
    method: 'POST',
    data: params,
  });
}

// 查询主产品列表
export const findSysMainProductList = () => {
  return request('/system/sysMainProduct/findSysMainProductList', {
    method: 'GET',
    data: {},
  });
}

// 系统主产品ID查询
export const findSysMainProductById = (params: MainProductIdParams) => {
  return request('/system/sysMainProduct/findSysMainProductById', {
    method: 'GET',
    params: params,
  });
}