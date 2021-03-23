import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { fetchGet, fetchPost } from '@/utils/request';
import { PageParams, PageRes } from '@/services/public';

export interface GetContactListQueryForm {}
export interface GetContactListParams extends GetContactListQueryForm, PageParams {}
export interface GetContactListRes {
  contactUsId: number;
  contactUsName: string;
  contactUsCompanyName: string;
  contactUsPhone: string;
  contactUsCompanyPosition: string;
  contactUsCity: string;
  contactUsEmail?: any;
  createDate?: any;
  updateDate?: any;
  operUser?: any;
  isDel?: any;
}
export const getContactList = (params: GetContactListParams) =>
  fetchGet<PageRes<GetContactListRes>>(
    '/saasoperation/officialsiteContactUs/getContactList',
    params,
  );
export const getContactListForTable = (
  { current, pageSize }: PaginatedParams[0],
  formData: GetContactListQueryForm,
) => {
  return getContactList({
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
