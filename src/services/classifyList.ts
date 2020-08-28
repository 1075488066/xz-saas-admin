import { get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';

export interface FindSysMainProductAppTypePageParams {
  productAppTypeName?: string;
}

export interface AddSysMainProductAppTypeParams {
  productAppTypeCate: number;
  productAppTypeName: string;
  productAppTypeIntro: string;
}

export interface ProductAppTypeCateParams {
  productAppTypeCate: number;
}

export interface ProductAppTypeIdParams {
  productAppTypeId: number;
}
export interface TableListItem {
  productAppTypeId: number;
  productAppTypeName: string;
  productAppTypeCate: number;
  productAppTypeIntro: string;
}

interface UpdateSysMainProductAppTypeParams extends AddSysMainProductAppTypeParams, ProductAppTypeIdParams {
}

interface DeleteSysMainProductAppTypeParams extends ProductAppTypeIdParams {
}



// 分类列表
export const findSysMainProductAppTypePage = ({ current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductAppTypePageParams) => {
  return get('/saasoperation/sysMainProductAppType/findSysMainProductAppTypePage', {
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

// 添加分类
export const addSysMainProductAppType = (params: AddSysMainProductAppTypeParams) => {
  return post('/saasoperation/sysMainProductAppType/addSysMainProductAppType', params);
}

// 修改分类
export const updateSysMainProductAppType = (params: UpdateSysMainProductAppTypeParams) => {
  return post('/saasoperation/sysMainProductAppType/updateSysMainProductAppType', params);
}

// 删除分类
export const deleteSysMainProductAppType = (params: DeleteSysMainProductAppTypeParams) => {
  return post('/saasoperation/sysMainProductAppType/deleteSysMainProductAppType', params);
}

// 应用分类列表
export const findSysMainProductAppTypeList = (params: ProductAppTypeCateParams) => {
  return get('/saasoperation/sysMainProductAppType/findSysMainProductAppTypeList', params);
}

// 分类byid查询
export const findSysMainProductAppTypeById = (params: ProductAppTypeIdParams) => {
  return get('/saasoperation/sysMainProductAppType/findSysMainProductAppTypeById', params);
}

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
}