import { fetchGet, fetchPost } from '@/utils/request';
import type { PaginatedParams } from 'ahooks/lib/useAntdTable';

// 分页参数
export interface PageParams {
  currentPage: number;
  pageSize: number;
}
// 分页返回值
export interface PageRes<T> {
  /** 当前第几页 */
  current: number;
  /** 总条数 */
  total: number;
  /** 记录列表 */
  records: T[];
}
// 页面数据
export interface PageData {
  /** 页面名称 */
  pageconfigDataRecordName: string;
  /** 页面识别码 */
  pageconfigDataRecordWord: string;
  /** 页面路径 */
  pageconfigPath: string;
}
// 功能数据
export interface FuncData {
  /** 功能识别码 */
  pageconfigFuncRecordWord: string;
  /** 功能名称 */
  pageconfigFuncRecordName: string;
  /** 页面识别码 */
  pageconfigDataWord: string;
  page?: any;
}
// 配置json
export interface ConfigData {
  /** 页面列表 */
  pageDataList: PageData[];
  /** 功能列表 */
  funcDataList: FuncData[];
}

/** 差异类型 0新增 1修改 2删除 */
export enum PageconfigDataVerDifferentTypeEnum {
  Add = 0,
  Update = 1,
  Del = 2,
}

/** 内容项类型 1页面 2功能 */
export enum PageconfigDataTypeEnum {
  Page = 1,
  Func = 2,
}

// 差异数据
export interface DiffData {
  /** 差异类型 0新增 1修改 2删除 */
  pageconfigDataVerDifferentType: PageconfigDataVerDifferentTypeEnum;
  /** 内容项类型 1页面 2功能 */
  pageconfigDataType: PageconfigDataTypeEnum;
  /** 内容项名称 */
  pageconfigDataName: string;
  /** 内容项识别码 */
  pageconfigDataWord: string;
  page?: any;
}
// 返回值
export interface SelectLatePageDataRes extends ConfigData {
  /** 当前使用的版本号 */
  dataVerId: number;
}
// 表单字段
export interface ConfigDataFormValues
  extends Pick<
    AddPageConfigDataParams,
    'pageconfigDataName' | 'pageconfigDataVerNumber' | 'mainProductId'
  > {
  configData: string;
}

export interface SelectLatePageDataParams {
  mainProductId: number;
}

// 查询最新页面维护信息
export const selectLatePageData = (params: SelectLatePageDataParams) =>
  fetchGet<SelectLatePageDataRes | undefined>(
    '/saasoperation/sysPageconfigData/selectLatePageData',
    params,
  );

// 请求参数
export interface AddPageConfigDataParams {
  /** 页面列表 */
  pageDataList: PageData[];
  /** 功能列表 */
  funcDataList: FuncData[];
  /** 差异列表 */
  diffDataList: DiffData[];
  /** 主产品id */
  mainProductId: number;
  /** 版本号 */
  pageconfigDataVerNumber: number;
  /** 数据文件名称 */
  pageconfigDataName: string;
  /** 老版本id */
  pageconfigDataOldverId?: number;
}
// 权限数据维护
export const addPageConfigData = (params: AddPageConfigDataParams) =>
  fetchPost('/saasoperation/sysPageconfigData/addPageConfigData', params);

export interface ConfigDataQueryFrom {
  mainProductId?: number;
}

interface SelectPageDataListParams extends ConfigDataQueryFrom, PageParams {}

// 查询数据文件列表
export const selectPageDataList = (params: SelectPageDataListParams) =>
  fetchGet<PageRes<ConfigDataItem>>('/saasoperation/sysPageconfigData/selectPageDataList', params);

export const selectPageDataListForTable = (
  { current, pageSize }: PaginatedParams[0],
  formData: ConfigDataQueryFrom,
) => {
  return selectPageDataList({ currentPage: current, pageSize, ...formData }).then((res) => {
    return {
      total: res.data.total,
      list: res.data.records,
    };
  });
};

/** 目前是否使用 0否1是 */
export enum IsEnableEnum {
  No = 0,
  Yes = 1,
}

export enum FlagEnum {
  NO = 0,
  YES = 1,
}

export interface ConfigDataItem {
  /** 数据文件名称 */
  pageconfigDataName: string;
  /** 主产品id */
  mainProductId: number;
  /** 主产品名称 */
  mainProductName: string;
  /** 数据文件的版本号 */
  pageconfigDataVerNumber: string;
  /** 配置文件路径 */
  pageconfigPath: string;
  /** 差异数据列表 */
  diffDataList: DiffData[];
  /** 数据文件的ID */
  pageconfigDataVerId: number;
  /** 创建时间 */
  createDate: number;
  /** 目前是否使用 0否1是 */
  isEnable: IsEnableEnum;
  /** 是否可以切换 1-标识可以切换 0-不可以切换 */
  flag: FlagEnum;
}

interface UpdatePageDataInfoParams {
  dataVerId: number;
}

interface UpdatePageDataInfoRes {
  data?: any;
}

// 切换版本
export const updatePageDataInfo = (params: UpdatePageDataInfoParams) =>
  fetchGet<UpdatePageDataInfoRes>('/saasoperation/sysPageconfigData/updatePageDataInfo', params);
