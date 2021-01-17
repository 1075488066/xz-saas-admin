import { fetchGet, fetchPost } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { PageParams, PageRes } from './public';

export interface SelectFuncDataListParams {
  /** 功能名字或者功能识别码 */
  funcParam: string;
  /** 页面名字或者页面识别码或者页面路径 */
  pageParam: string;
  /** 主产品id */
  mainProductId: number;
}

export interface SelectFuncDataListParamsWithPageParams
  extends SelectFuncDataListParams,
    PageParams {}

export interface SelectFuncDataListRes {
  /** id */
  pageconfigFuncId: number;
  /** 功能名字 */
  pageconfigFuncRecordName: string;
  /** 功能识别码 */
  pageconfigFuncRecordWord: string;
  /** 页面名称 */
  pageconfigDataRecordName: string;
  /** 所属主产品名称 */
  mainProductName: string;
}

export const selectFuncDataList = (params: SelectFuncDataListParamsWithPageParams) =>
  fetchGet<PageRes<SelectFuncDataListRes>>(
    '/saasoperation/sysPageconfigData/selectFuncDataList',
    params,
  );

export const selectFuncDataListForTable = (
  { current, pageSize }: PaginatedParams[0],
  formData: SelectFuncDataListParams,
) => {
  return selectFuncDataList({ currentPage: current, pageSize, ...formData }).then((res) => {
    return {
      total: res.data.total,
      list: res.data.records,
    };
  });
};

// 设置是否测试
export interface UpdateSysPageFuncIsTestParams {
  pageconfigFuncId: number;
  isTest: number;
}
export const updateSysPageFuncIsTest = (params: UpdateSysPageFuncIsTestParams) =>
  fetchPost('/saasoperation/sysPageconfigFunc/updateSysPageFuncIsTest', params);
