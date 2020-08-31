import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { get, post } from '../utils/request';

export interface FindSysMainProductPageParams {
  authApiName?: string;
  authApiType?: number;
}

export interface AddParams {
  authApiName: string;
  authApiType: number;
  authApiPath: string;
  mainProductId: number;
  remark: string;
}

export interface EditParams extends AddParams {
  authApiId: number;
}

export interface MainProductIdParams {
  authApiId: number;
}
export interface StopParams {
  authApiId: number;
  isDiscard: number;
}
export interface TableListItem {
  authApiId: number;
  authApiName: string;
  authApiPath: string;
  authApiVer: string;
  mainProductName: string;
  authApiType: number;
  remark: string;
  operUserName: string;
  updateDate: number;
  isDiscard: number;
}

export interface findSysMainProductAppTypeListParams {
  productAppTypeCate: number;
}

interface DeleteSysMainProductParams extends MainProductIdParams {}

// 分页查询
export const findSysMainProductPage = (
  { current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductPageParams,
) => {
  return get('/saasoperation/sysAuthApi/findSysAuthApiPage', {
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
export const deleteSysMainProduct = (params: DeleteSysMainProductParams) =>
  post('/saasoperation/sysAuthApi/deleteSysAuthApi', params);

// 停用启用
export const handleStop = (params: StopParams) =>
  post('/saasoperation/sysAuthApi/updateSysAuthApiIsDiscard', params);

// 添加api
export const addApi = (params: AddParams) =>
  post('/saasoperation/sysAuthApi/addSysAuthApi', params);

// 编辑api
export const editApi = (params: EditParams) =>
  post('/saasoperation/sysAuthApi/updateSysAuthApi', params);
