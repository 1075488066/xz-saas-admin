// 消息类型
import { httpGet, httpPost } from '@/utils/request';
import { PageParams, PageRes, PaginatedParams } from '@/services/public';

// 消息类型添加
export interface SaasoperationOpenMessageTypeAddParams {
  /* 分类id */
  messageTypeId: number;

  /* 父级id */
  messageTypeParentId: number;

  /* 名字 */
  messageTypeName: string;
}
export const saasoperationOpenMessageTypeAdd = (params: SaasoperationOpenMessageTypeAddParams) =>
  httpPost('/saasoperation/openMessageType/add', params);

// 消息类型删除
export interface SaasoperationOpenMessageTypeDelParams {
  /* 分类id */
  messageTypeId: number;
}
export const saasoperationOpenMessageTypeDel = (params: SaasoperationOpenMessageTypeDelParams) =>
  httpGet('/saasoperation/openMessageType/del', params);

// 消息类型分类
export interface SaasoperationOpenMessageTypeListRes {
  /* id */
  messageTypeId: number;

  /* 父级id */
  messageTypeParentId: number;
  orderBy: number;

  /* 消息个数 */
  messageCount: number;

  /* api个数 */
  apiCount: number;

  /* 名字 */
  messageTypeName: string;

  /* 字级列表 */
  dtoList: any[];
}
export const saasoperationOpenMessageTypeList = (param) => {
  console.log('exe');
  return httpGet<SaasoperationOpenMessageTypeListRes[]>(
    '/saasoperation/openMessageType/list',
    param,
  );
};

export const saasoperationOpenMessageTypeForTable = (
  pageParams: PaginatedParams[0],
  formData: any,
) => {
  console.log(111);
  return saasoperationOpenMessageTypeList({
    currentPage: pageParams.current,
    pageSize: pageParams.pageSize,
    ...formData,
  }).then((data) => {
    return {
      total: 1,
      list: data,
    };
  });
};

// 消息类型下拉列表
export interface SaasoperationOpenMessageTypeDroplistRes {
  messageTypeId: number;
  messageTypeName: string;
  dtoList: any[];
}
export const saasoperationOpenMessageTypeDroplist = () =>
  httpGet<SaasoperationOpenMessageTypeDroplistRes[]>('/saasoperation/openMessageType/droplist');

// 消息类型移动
export interface SaasoperationOpenMessageTypeMoveParams {
  /* 类型id */
  messageTypeId: number;

  /* 0 上移 1-下移 */
  type: number;
}
export const saasoperationOpenMessageTypeMove = (params: SaasoperationOpenMessageTypeMoveParams) =>
  httpGet('/saasoperation/openMessageType/move', params);
