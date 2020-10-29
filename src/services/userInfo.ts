import { get, post } from '@/utils/request';
export interface TableListItem {
  account: number;
  avatar: string;
  createDate: number;
  createUserName: string;
  deductionCoupon: number;
  discountsCoupon: number;
  nickname: string;
  phoneAreaCode: string;
  possessClose: number;
  possessOpen: number;
  saasUserOuterId: string;
  useClose: number;
  useOpen: number;
  userCreateBy: number;
  userStatus: number;
}

export interface TableListPagination {
  pageSize: number;
  current: number;
}

export interface TableListData {
  list: TableListItem[];
  pagination: Partial<TableListPagination>;
}

export interface AddAccountUserParams {
  code: number;
  phone: number;
}

export interface TableListParams { }

export interface FindAccoutParams {
  account?: string;
}
export interface UpdateAccoutParams {
  saasUserOuterId: string;
  userStatus: number;
}

export const addAccountUser = (params: AddAccountUserParams) => post('/saasoperation/sysOperUser/addAccountUser', params)
export const updateSysAccountById = (params: UpdateAccoutParams) => post('/saasoperation/sysAccount/updateSysAccountById', params);
export const findSysAccountPage = ({ current, pageSize }: TableListPagination,
  formData: FindAccoutParams) => {
  return get('/saasoperation/sysAccount/findSysAccountPage', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then(res => {
    return {
      total: res.data.total,
      list: res.data.records,
    }
  });
}
