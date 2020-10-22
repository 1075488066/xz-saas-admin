import { get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';

export interface FindSysMainProductAppPageParams {
  mainProductAppName?: string;
}

export interface findSysMainProductAppTypeListParams {
  productAppTypeCate: number;
}

export interface AddSysMainProductAppParams {
  productAppTypeId: number;
  mainProductId: number;
  mainProductAppName: string;
  mainProductAppIntro: string;
  mainProductAppPath: string;
  mainProductAppStatus: number;
  mainProductAppIcon: string;
}

export interface MainProductIdParams {
  mainProductAppId: number;
}
export interface TableListItem {
  mainProductAppId: number;
  mainProductAppIcon: string;
  mainProductAppName: string;
  mainProductAppIntro: string;
  productAppTypeName: string;
  mainProductName: string;
  mainProductAppPath: string;
  mainProductAppStatus: number;
}

interface UpdateSysMainProductAppParams extends AddSysMainProductAppParams, MainProductIdParams {}

interface DeleteSysMainProductAppParams extends MainProductIdParams {}

// 主产品应用分页
export const findSysMainProductAppPage = (
  { current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductAppPageParams,
) => {
  return get('/saasoperation/sysMainProductApp/findSysMainProductAppPage', {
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

// 主产品应用添加
export const addSysMainProductApp = (params: AddSysMainProductAppParams) => {
  return post('/saasoperation/sysMainProductApp/addSysMainProductApp', params);
};

// 主产品应用修改
export const updateSysMainProductApp = (params: UpdateSysMainProductAppParams) => {
  return post('/saasoperation/sysMainProductApp/updateSysMainProductApp', params);
};

// 主产品应用删除
export const deleteSysMainProductApp = (params: DeleteSysMainProductAppParams) => {
  return post('/saasoperation/sysMainProductApp/deleteSysMainProductApp', params);
};

// 主产品应用列表
export const findSysMainProductAppList = () => {
  return get('/saasoperation/sysMainProductApp/findSysMainProductAppList');
};

// 主产品应用ID查询
export const findSysMainProductAppById = (params: MainProductIdParams) => {
  return get('/saasoperation/sysMainProductApp/findSysMainProductAppById', params);
};

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
};

// 产品分类
export const findSysMainProductAppTypeList = (params: findSysMainProductAppTypeListParams) =>
  get('/saasoperation/sysMainProductAppType/findSysMainProductAppTypeList', params);

// 前置项分类
export const findSysSubProductList = (mainProductAppId: string) =>
  get('/saasoperation/sysSubProduct/findSysSubProductList', {
    mainProductId: mainProductAppId,
  }).then(({ data }) => {
    return data;
  });
