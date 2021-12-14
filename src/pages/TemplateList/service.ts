// API列表
import { fetchGet, fetchPost, httpGet, httpPost } from '@/utils/request';
import { PageParams, PageRes } from '@/services/public';

export const MiniprogramRelease = (params) => {
  return fetchGet('/saasoperation/sysMiniprogramTemplate/autoRelease', params);
};
// 分页API列表
export interface SaasoperationOpenApiInfoFindApiInfoPageParams {
  /* API名称 */
  apiName: string;

  /* 分类 */
  apiType: string;

  /* 产品类型 1主产品 2子产品 */
  productAppType: string;

  /* 产品ID */
  productAppId: string;
  currentPage: number;
  pageSize: number;
}
export interface SaasoperationOpenApiInfoFindApiInfoPageRes {
  total: number;
  size: number;
  pages: number;
  current: number;
  records: Record[];
}
interface Record {
  /* ID */
  openApiInfoId: number;

  /* API名称 */
  apiName: string;

  /* API描述 */
  content: string;

  /* 分类 */
  typeName: string;

  /* 接口限制 */
  limitExplain: string;

  /* 适用产品 */
  productName: string;
}
export const saasoperationOpenApiInfoFindApiInfoPage = (
  params: SaasoperationOpenApiInfoFindApiInfoPageParams,
) =>
  httpGet<SaasoperationOpenApiInfoFindApiInfoPageRes>(
    'https://saastest.xzintl.com/api/operation/saasoperation/sysMiniprogramTemplate/findMiniprogramTemplate',
    params,
  );

export const saasoperationOpenApiInfoFindApiInfoForTable = (
  pageParams: PaginatedParams[0],
  formData: any,
) => {
  console.log(formData);
  return saasoperationOpenApiInfoFindApiInfoPage({
    currentPage: pageParams.current,
    pageSize: pageParams.pageSize,
    ...formData,
  }).then((data) => {
    return {
      total: data.total,
      list: data.records,
    };
  });
};

// API查询
export interface SaasoperationOpenApiInfoFindApiInfoParams {
  /* ID */
  openApiInfoId: number;
}
export interface SaasoperationOpenApiInfoFindApiInfoRes {
  /* ID */
  openApiInfoId: number;

  /* API名称 */
  apiName: string;

  /* API描述 */
  content: string;

  /* 分类 */
  apiType: number;

  /* 接口限制 */
  limitExplain: string;

  /* 适用产品 */
  openMessageAppJoinVOS: OpenMessageAppJoinVO[];
}
interface OpenMessageAppJoinVO {
  /* ID */
  openMessageAppJoinId: number;

  /* 产品类型 1主产品 2子产品 */
  productAppType: number;

  /* 产品ID */
  productAppId: number;
}
export const saasoperationOpenApiInfoFindApiInfo = (
  params: SaasoperationOpenApiInfoFindApiInfoParams,
) =>
  httpGet<SaasoperationOpenApiInfoFindApiInfoRes>('/saasoperation/openApiInfo/findApiInfo', params);

// API添加
export interface SaasoperationOpenApiInfoAddApiInfoParams {
  /* API名称 */
  apiName: string;

  /* API描述 */
  content: string;

  /* 分类 */
  apiType: number;

  /* 接口限制 */
  limitExplain: string;

  /* 适用产品 */
  appJoinDTOS: AppJoinDTO[];
}
interface AppJoinDTO {
  /* 产品类型 1主产品 2子产品 */
  productAppType: number;

  /* 产品ID */
  productAppId: number;
}
export const saasoperationOpenApiInfoAddApiInfo = (
  params: SaasoperationOpenApiInfoAddApiInfoParams,
) => httpPost('/saasoperation/openApiInfo/addApiInfo', params);

// API修改
export interface SaasoperationOpenApiInfoUpdateApiInfoParams {
  /* ID */
  openApiInfoId: number;

  /* API名称 */
  apiName: string;

  /* API描述 */
  content: string;

  /* 分类 */
  apiType: number;

  /* 接口限制 */
  limitExplain: string;

  /* 适用产品 */
  appJoinDTOS: AppJoinDTO[];
}
interface AppJoinDTO {
  /* ID,为空则新增 */
  openMessageAppJoinId: number;

  /* 产品类型 1主产品 2子产品 */
  productAppType: number;

  /* 产品ID */
  productAppId: number;
}
export const saasoperationOpenApiInfoUpdateApiInfo = (
  params: SaasoperationOpenApiInfoUpdateApiInfoParams,
) => httpPost('/saasoperation/openApiInfo/updateApiInfo', params);

// API删除
export interface SaasoperationOpenApiInfoDeleteApiInfoParams {
  /* ID */
  openApiInfoId: number;
}
export const saasoperationOpenApiInfoDeleteApiInfo = (
  params: SaasoperationOpenApiInfoDeleteApiInfoParams,
) => httpPost('/saasoperation/openApiInfo/deleteApiInfo', params);
