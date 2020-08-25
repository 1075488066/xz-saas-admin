import { get, post } from '@/utils/request';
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
  return get('/system/sysSubProduct/findSysSubProductPage', {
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

// 子产品添加
export const addSysSubProduct = (params: AddSysSubProductParams) => {
  return post('/system/sysSubProduct/addSysSubProduct', params);
}

// 子产品修改
export const updateSysSubProduct = (params: UpdateSysSubProductParams) => {
  return post('/system/sysSubProduct/updateSysSubProduct', params);
}

// 子产品删除
export const deleteSysSubProduct = (params: DeleteSysSubProductParams) => {
  return post('/system/sysSubProduct/deleteSysSubProduct', params);
}

// 查询子产品列表
export const findSysSubProductList = () => {
  return get('/system/sysSubProduct/findSysSubProductList');
}

// 子主产品ID查询
export const findSysSubProductById = (params: SubProductIdParams) => {
  return get('/system/sysSubProduct/findSysSubProductById', params);
}

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/system/sysMainProduct/findSysMainProductList');
}