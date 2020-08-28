import { get, post } from '@/utils/request';
export interface TableListItem { }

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


export const addAccountUser = (params: AddAccountUserParams) => post('/saasoperation/addAccountUser', params)
