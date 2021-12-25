// GMC标签计算项
import { httpGet, httpPost } from '@/utils/request';

// 编辑标签计算项
export interface SaasoperationLabelCalculateSaveOrUpdateParams {
  /* 标签计算项ID（编辑时传入） */
  labelCalculateId: string;

  /* 标签计算项分类ID */
  labelCalculateTypeId: string;

  /* 标签计算项名称 */
  labelCalculateName: string;

  /* 标签计算项Code */
  labelCalculateCode: string;

  /* 标签计算项描述 */
  desc: string;

  /* 是否实时 0-否 1-是 */
  realTime: number;
}
export const saasoperationLabelCalculateSaveOrUpdate = (
  params: SaasoperationLabelCalculateSaveOrUpdateParams,
) => httpPost('/saasoperation/labelCalculate/saveOrUpdate', params);

// 标签计算项详情
export interface SaasoperationLabelCalculateDetailParams {
  /* 标签计算项ID */
  calculateId: string;
}
export interface SaasoperationLabelCalculateDetailRes {
  /* 标签计算项ID */
  labelCalculateId: number;

  /* 标签计算项分类ID */
  labelCalculateTypeId: number;

  /* 标签计算项分类名称 */
  labelCalculateTypeName: string;

  /* 标签计算项名称 */
  labelCalculateName: string;

  /* 标签计算项Code */
  labelCalculateCode: string;

  /* 标签计算项描述 */
  desc: string;

  /* 是否实时 0-否 1-是 */
  realTime: number;
}
export const saasoperationLabelCalculateDetail = (
  params: SaasoperationLabelCalculateDetailParams,
) => httpGet<SaasoperationLabelCalculateDetailRes>('/saasoperation/labelCalculate/detail', params);

// 标签计算项分类列表
export interface SaasoperationLabelCalculateTypeListRes {
  /* 标签计算项分类ID */
  labelCalculateTypeId: number | null;

  /* 标签计算项分类名称 */
  labelCalculateTypeName: string | null;
}
export const saasoperationLabelCalculateTypeList = () => {
  return httpGet<SaasoperationLabelCalculateTypeListRes[]>(
    '/saasoperation/labelCalculateType/list',
  ).then((res) => {
    console.log(res);
    return res;
  });
};

// 标签计算项列表
export interface SaasoperationLabelCalculateListParams {
  /* 计算项名称/识别码 */
  labelCalculateInfo?: string;

  /* 标签计算项ID */
  labelCalculateTypeId?: string;

  /* 实时性 0-非实时 1-实时 */
  realTime?: string;
}
export const saasoperationLabelCalculateList = (params: SaasoperationLabelCalculateListParams) =>
  httpGet('/saasoperation/labelCalculate/list', params);

export const saasoperationLabelCalculateSort = (params: {
  id: number | string;
  sortNum: number | string;
}) => {
  return httpPost('/saasoperation/labelCalculate/sort', params);
};

export const saasoperationLabelCalculateDel = (params: { labelCalculateId: string | number }) => {
  return httpPost('/saasoperation/labelCalculate/del', params);
};
