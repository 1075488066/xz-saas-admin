// 消息列表
import { httpGet, httpPost } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';

// 分页消息列表
export interface SaasoperationOpenMessageFindMessageTemplatePageParams {
  /* 名称 */
  msgName: string;

  /* 分类ID */
  msgType: number;

  /* 产品类型 1主产品 2子产品 */
  productAppType: number;

  /* 产品ID */
  productAppId: number;
  currentPage: number;
  pageSize: number;
}
export interface SaasoperationOpenMessageFindMessageTemplatePageRes {
  total: number;
  size: number;
  pages: number;
  current: number;
  records: Record[];
}
interface Record {
  /* ID */
  openMessageTemplateId: number;

  /* 消息名称 */
  msgName: string;

  /* 消息路径 */
  docUrl: string;

  /* 分类 */
  typeName?: any;

  /* Event事件 */
  eventCode: string;

  /* 适用产品 */
  productName: string;
}
export const saasoperationOpenMessageFindMessageTemplatePage = (
  params: SaasoperationOpenMessageFindMessageTemplatePageParams,
) =>
  httpGet<SaasoperationOpenMessageFindMessageTemplatePageRes>(
    '/saasoperation/openMessage/findMessageTemplatePage',
    params,
  );

// 查询消息列表
export interface SaasoperationOpenMessageFindMessageTemplateParams {
  /* ID */
  openMessageTemplateId: number;
}
export interface SaasoperationOpenMessageFindMessageTemplateRes {
  /* ID */
  openMessageTemplateId: number;

  /* 消息名称 */
  msgName: string;

  /* 分类 */
  msgType: number;

  /* Event事件 */
  eventCode: string;

  /* 消息路径 */
  docUrl: string;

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
export const saasoperationOpenMessageFindMessageTemplate = (
  params: SaasoperationOpenMessageFindMessageTemplateParams,
) =>
  httpGet<SaasoperationOpenMessageFindMessageTemplateRes>(
    '/saasoperation/openMessage/findMessageTemplate',
    params,
  );

export const saasoperationOpenMessageFindMessageTemplateForTable = (
  pageParams: PaginatedParams[0],
  formData: any,
) => {
  console.log(formData);
  return saasoperationOpenMessageFindMessageTemplatePage({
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

// 添加消息
export interface SaasoperationOpenMessageAddMessageTemplateParams {
  /* 消息名称 */
  msgName: string;

  /* 分类 */
  msgType: number;

  /* Event事件 */
  eventCode: string;

  /* 消息路径 */
  docUrl: string;

  /* 适用产品 */
  appJoinDTOS: AppJoinDTO[];
}
interface AppJoinDTO {
  /* 产品类型 1主产品 2子产品 */
  productAppType: number;

  /* 产品ID */
  productAppId: number;
}
export const saasoperationOpenMessageAddMessageTemplate = (
  params: SaasoperationOpenMessageAddMessageTemplateParams,
) => httpPost('/saasoperation/openMessage/addMessageTemplate', params);

// 修改消息
export interface SaasoperationOpenMessageUpdateMessageTemplateParams {
  /* ID */
  openMessageTemplateId: number;

  /* 消息名称 */
  msgName: string;

  /* 分类 */
  msgType: number;

  /* Event事件 */
  eventCode: string;

  /* 消息路径 */
  docUrl: string;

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
export const saasoperationOpenMessageUpdateMessageTemplate = (
  params: SaasoperationOpenMessageUpdateMessageTemplateParams,
) => httpPost('/saasoperation/openMessage/updateMessageTemplate', params);

// 删除消息
export interface SaasoperationOpenMessageDeleteMessageTemplateParams {
  /* ID */
  openMessageTemplateId: number;
}
export const saasoperationOpenMessageDeleteMessageTemplate = (
  params: SaasoperationOpenMessageDeleteMessageTemplateParams,
) => httpPost('/saasoperation/openMessage/deleteMessageTemplate', params);
