// 消息类型
import { httpGet, httpPost } from '@/utils/request';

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
export const saasoperationOpenMessageTypeList = () =>
  httpGet<SaasoperationOpenMessageTypeListRes[]>('/saasoperation/openMessageType/list');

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

// 查询产品树
export interface SaasoperationSysMainProductAppFindTreeProductRes {
  /* 去重ID */
  id: string;

  /* 去重父级ID */
  deDuplicationParentId: string;

  /* 产品ID */
  productId: number;

  /* 主产品ID */
  parentId: number;

  /* 产品名称 */
  productName: string;

  /* 产品类型 1-主产品 2-子产品 */
  productType: number;

  /* 子产品集合 */
  subProducts: SubProduct[];
}
interface SubProduct {
  /* 去重ID */
  id: string;

  /* 去重父级ID */
  deDuplicationParentId: string;

  /* 产品ID */
  productId: number;

  /* 主产品ID */
  parentId: number;

  /* 产品名称 */
  productName: string;

  /* 产品类型 1-主产品 2-子产品 */
  productType: number;

  /* 子产品集合 */
  subProducts: any[];
}
export const saasoperationSysMainProductAppFindTreeProduct = () =>
  httpGet<SaasoperationSysMainProductAppFindTreeProductRes[]>(
    '/saasoperation/sysMainProductApp/findTreeProduct',
  );
