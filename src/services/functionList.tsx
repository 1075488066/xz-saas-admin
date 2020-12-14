import { fetchGet } from '@/utils/request';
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
