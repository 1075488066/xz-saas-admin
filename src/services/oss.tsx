/** oss */
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { fetchGet, fetchPost } from '@/utils/request';
import { PageParams, PageRes } from '@/services/public';

// 获取上传凭证
export interface GenPolicyRes {
  accessid: string;
  policy: string;
  signature: string;
  dir: string;
  host: string;
  expire: string;
  callback: string;
}
export const genPolicy = () => fetchGet<GenPolicyRes>('/oss/operation/direct/getPolicy');

// 获取图片列表
export const selectOssImageList = (params: PageParams) =>
  fetchGet<PageRes<any>>('/oss/operation/sysSaasImagesStore/findCDR', params);
export const selectOssImageListForTable = ({ current, pageSize }: PaginatedParams[0]) => {
  return selectOssImageList({
    currentPage: current,
    pageSize,
  }).then((res) => {
    return {
      total: res.data.total,
      list: res.data.records,
    };
  });
};
