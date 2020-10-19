import { get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';

//w
export interface FindSysMainProductAppPageParams {
  multiProductName?: string;
}

//w
export interface AddSysMainProductAppParams {
  multiProductName: string;
  multiProductIcon: string;
  multiProductStoreType: number;
  mainProductId: number;
  subProductId: number;
  multiProductIntro?: string;
}
//w
export interface MainProductIdParams {
  multiProductId: number;
}
export interface TableListItem extends AddSysMainProductAppParams {
  multiProductId: number;
}
//w
interface UpdateSysMainProductAppParams extends AddSysMainProductAppParams, MainProductIdParams {}
//w
interface DeleteSysMainProductAppParams extends MainProductIdParams {}

//w
// 主产品数字应用分页
export const findSysMainProductAppPage = (
  { current, pageSize }: PaginatedParams[0],
  formData: FindSysMainProductAppPageParams,
) => {
  return get('/saasoperation/sysMultiProduct/findSysMultiProductPage', {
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

//w
// 主产品数字应用添加
export const addSysMainProductApp = (params: AddSysMainProductAppParams) => {
  return post('/saasoperation/sysMultiProduct/addSysMultiProduct', params);
};

//w
// 主产品数字应用修改
export const updateSysMainProductApp = (params: UpdateSysMainProductAppParams) => {
  return post('/saasoperation/sysMultiProduct/updateSysMultiProduct', params);
};

//w
// 主产品数字应用删除
export const deleteSysMainProductApp = (params: DeleteSysMainProductAppParams) => {
  return post('/saasoperation/sysMultiProduct/deleteSysMultiProduct', params);
};

// // 主产品数字应用列表
// export const findSysMainProductAppList = () => {
//   return get('/saasoperation/sysMainProductApp/findSysMainProductAppList');
// };

// 主产品数字应用ID查询  by id
export const findSysMainProductAppById = (params: MainProductIdParams) => {
  return get('/saasoperation/sysMultiProduct/findSysMultiProductById', params);
};

//w
// 查询子产品列表
export const findSysSubProductList = () => {
  return get('/saasoperation/sysSubProduct/findSysSubProductList');
};
//w
// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
};
