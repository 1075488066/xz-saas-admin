import { fetchPost, get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';

export interface TableListItem {
  contactName: string;
  smsMobile: string;
  contactEmail: string;
  merchantName: string;
  merchantPcdCode: string;
  checkStatus: number;
  companyRegAddress: string;
  merchantInfoId: number;
}

interface FormData {
  checkStatus?: number;
}

// 主产品应用列表
export const findList = ({ current, pageSize }: PaginatedParams[0], formData: FormData) => {
  return get('/saasoperation/sysMerchantInfo/selectMerInfoList', {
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

export interface SubmitMerchantInfoParams {
  merchantInfoId: number;
}
// 提交到银盛
export const submitMerchantInfo = (params: SubmitMerchantInfoParams) =>
  fetchPost('/saasoperation/sysMerchantInfo/submitMerchantInfo', params);
