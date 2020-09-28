import { get } from '@/utils/request';

export interface LoginParamsType {
  accout: string;
  password: string;
}

export const fakeAccountLogin = (params: LoginParamsType) => get('/saasoperation/sysOperUser/login', params);
