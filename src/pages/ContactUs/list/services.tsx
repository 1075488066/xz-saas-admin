import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { fetchGet, fetchPost } from '@/utils/request';
import { PageParams, PageRes } from '@/services/public';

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
export const getContactList = (params: PageParams) =>
  fetchPost<PageRes<GetContactListRes>>(
    '/saasoperation/officialsiteContactUs/getContactList',
    params,
  );
