import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { get, post } from '@/utils/request';
export interface FindSysMainProductPageParams {
  mainProductName?: string;
}

export interface State {
  orderId: number;
}
export interface Agree {
  orderId: number;
  remark: string;
  orderStatus: number;
}
export interface FindOrderDetailInfo {
  attrValue: string;
  orderDetailCount: number;
  orderDetailId: number;
  orderDetailPrice: number;
  orderId: number;
  paidItemIcon: string;
  paidItemName: string;
}
export interface Info {
  createDate: number;
  findOrderDetailInfos: FindOrderDetailInfo[];
  mobile: string;
  orderId: number;
  orderPayType: number;
  orderStatus: number;
  orderTotalAmount: number;
  payAccount: string;
  payName: string;
  payTime: number;
  phoneAreaCode: string;
  remark?: string;
  storesysName: string;
}

// interface UpdateSysMainProductParams extends AddSysMainProductParams, MainProductIdParams {
// }

// interface DeleteSysMainProductParams extends MainProductIdParams {
// }

export const findOrderInfo = (params: State) =>
  get('/saasoperation/sysOrder/findOrderInfo', params);
export const agree = (params: Agree) => post('/saasoperation/sysOrder/checkOrder', params);
