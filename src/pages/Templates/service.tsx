import { httpGet, httpPost } from '@/utils/request';
import type { PaginatedParams } from 'ahooks/lib/useAntdTable';
import type { PageParams, PageRes } from '@/services/public';

export type SelectGetTemplateListForm = {};
export interface SelectGetTemplateListItem {
  errcode: number;
  errmsg: string;
  template_list: DraftListItem[];
}
export interface DraftListItem {
  create_time: number;
  user_version: string;
  user_desc: string;
  template_id: number;
}
export const selectGetTemplateList = () =>
  httpGet<SelectGetTemplateListItem>(
    'https://saastest.xzintl.com/api/wechat/ThirdPartyDocking/Wechat/Agent/MiniProgram/GetTemplateList',
  );
export const selectGetTemplateListForTable = (
  pageParams: PaginatedParams[0],
  formData: SelectGetTemplateListForm,
) => {
  return selectGetTemplateList().then((data) => {
    return {
      total: data.template_list.length,
      list: data.template_list.sort((a, b) => b.create_time - a.create_time),
    };
  });
};

// 将草稿添加到代码模板库
export interface AddtoTemplateParams {
  data: {
    draftID: number;
  };
}
export const addtoTemplate = (params: AddtoTemplateParams) =>
  httpPost(
    'https://saastest.xzintl.com/api/wechat/ThirdPartyDocking/Wechat/Agent/MiniProgram/AddtoTemplate',
    params,
  );

export interface UpdateMiniprogramTemplateParams {
  miniprogramTemplateId?: number;
  wechatTemplateId?: number;
  wechatTemplateVer?: string;
  wechatTemplateVerIntro?: string;
  subProductWord?: string;
  wechatTemplateStatus?: number;
}
export const updateMiniprogramTemplate = (params: UpdateMiniprogramTemplateParams) =>
  httpPost('/saasoperation/sysMiniprogramTemplate/updateMiniprogramTemplate', params);

export type SelectTemplateListForm = {};
export type SelectTemplateListParams = SelectTemplateListForm & PageParams;
export interface SelectTemplateListItem {
  miniprogramTemplateId: number;
  wechatTemplateId: number;
  wechatTemplateVer: string;
  wechatTemplateVerIntro: string;
  subProductWord: string;
  wechatTemplateStatus: number;
  createDate: number;
  updateDate: number;
  operUser: number;
  isDel: number;
}
export const selectTemplateList = (params: SelectTemplateListParams) =>
  httpGet<PageRes<SelectTemplateListItem>>(
    '/saasoperation/sysMiniprogramTemplate/findMiniprogramTemplate',
    params,
  );
export const selectTemplateListForTable = (
  pageParams: PaginatedParams[0],
  formData: SelectTemplateListForm,
) => {
  return selectTemplateList({
    currentPage: pageParams.current,
    pageSize: pageParams.pageSize,
    ...formData,
  }).then((data) => {
    return {
      total: data.total,
      list: data.records,
    };
  });
};

// 删除模板
export interface DeleteTemplateParams {
  data: {
    templateID: number;
  };
}
export const deleteTemplate = (params: DeleteTemplateParams) =>
  httpPost(
    'https://saastest.xzintl.com/api/wechat/ThirdPartyDocking/Wechat/Agent/MiniProgram/DeleteTemplate',
    params,
  );
