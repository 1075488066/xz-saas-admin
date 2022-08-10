// 消息列表
import { httpGet, httpPost } from '@/utils/request';
import type { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { PageParams, PageRes } from '@/services/public';

// 应用审核查询
export interface InnerSaasoperationLabelCalculateTypeApplicationSelectApplyCheckParams {
  /* 页码 */
  pageNum: number;

  /* 页面大小 */
  pageSize: number;

  /* 申请人手机号，精确查找 */
  phone: string;
}
export const innerSaasoperationLabelCalculateTypeApplicationSelectApplyCheck = (
  params: InnerSaasoperationLabelCalculateTypeApplicationSelectApplyCheckParams,
) => httpPost('/inner/saasoperation/labelCalculateType/application/selectApplyCheck', params);

// 运营后台审核
export interface InnerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusParams {
  /* 应用id */
  applicationId: number;

  /* 审核状态：审核中1；已通过2；审核拒绝3 */
  status: number;

  /* 审核人id */
  userId: number;
}
export interface InnerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusRes {}
export const innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatus = (
  params: InnerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusParams,
) =>
  httpPost<InnerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusRes>(
    '/inner/saasoperation/labelCalculateType/application/checkApplyStatus',
    params,
  );

export const saasoperationOpenMessageFindMessageTemplateForTable = (
  pageParams: PaginatedParams[0],
  formData: any,
) => {
  console.log(formData);
  return innerSaasoperationLabelCalculateTypeApplicationSelectApplyCheck({
    pageNum: pageParams.current,
    pageSize: pageParams.pageSize,
    ...formData,
  }).then((data) => {
    return {
      total: data.total,
      list: data.list,
    };
  });
};
