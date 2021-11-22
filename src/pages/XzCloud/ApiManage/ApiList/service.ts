import { httpGet, httpPost } from '@/utils/request';
import type { PaginatedParams } from 'ahooks/lib/useAntdTable';
import type { PageParams, PageRes } from '@/services/public';

export type SelectUserInfoListForm = {
  mobileNo: string;
};
export type SelectUserInfoListParams = SelectUserInfoListForm & PageParams;
export interface SelectUserInfoListItem {
  createDate: string;
  createSysEnabledNum: number;
  createSysExpireNum: number;
  createUser: string;
  mobileNo: string;
  serverId: number;
  source: string;
  useSysEnabledNum: number;
  useSysExpireNum: number;
  userId: number;
  userStatus: number;
  username: string;
}
export const selectUserInfoList = (params: SelectUserInfoListParams) =>
  httpGet<PageRes<SelectUserInfoListItem>>('/gmcuser/xz/userInfo/selectList', params);
export const selectUserInfoListForTable = (
  pageParams: PaginatedParams[0],
  formData: SelectUserInfoListForm,
) => {
  return selectUserInfoList({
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

// 冻结
export const frozenUserInfo = (userId: number) =>
  httpPost(`/gmcuser/xz/userInfo/frozen?userId=${userId}`);

// 冻结
export const unfrozenUserInfo = (userId: number) =>
  httpPost(`/gmcuser/xz/userInfo/unfrozen?userId=${userId}`);

// 新建
export interface CreateUserInfoParams {
  mobileAreaNo: string;
  mobileNo: string;
}
export const createUserInfo = (params: CreateUserInfoParams) =>
  httpPost('/gmcuser/xz/userInfo/create', params);
