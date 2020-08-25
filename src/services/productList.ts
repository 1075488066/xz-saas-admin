import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { get, post } from '@/utils/request';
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

export interface findSysMainProductAppTypeListParams {
  productAppTypeCate: number;
}

interface UpdateSysMainProductParams extends AddSysMainProductParams, MainProductIdParams {
}

interface DeleteSysMainProductParams extends MainProductIdParams {
}



// 系统主产品分页查询
export const findSysMainProductPage = ({ current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductPageParams) => {
  return get('/system/sysMainProduct/findSysMainProductPage', {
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

// 系统主产品添加
export const addSysMainProduct = (params: AddSysMainProductParams) => post('/system/sysMainProduct/addSysMainProduct', params);
// 系统主产品修改
export const updateSysMainProduct = (params: UpdateSysMainProductParams) => post('/system/sysMainProduct/updateSysMainProduct', params);

// 系统主产品删除
export const deleteSysMainProduct = (params: DeleteSysMainProductParams) => post('/system/sysMainProduct/deleteSysMainProduct', params);

// 查询主产品列表
export const findSysMainProductList = () => get('/system/sysMainProduct/findSysMainProductList');

// 系统主产品ID查询
export const findSysMainProductById = (params: MainProductIdParams) => get('/system/sysMainProduct/findSysMainProductById', params);

// 产品分类
export const findSysMainProductAppTypeList = (params: findSysMainProductAppTypeListParams) => get('/system/sysMainProductAppType/findSysMainProductAppTypeList', params);
