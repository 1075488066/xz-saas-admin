import { get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
export interface MainProductIdParams {
  mainProductId: number;
}

export interface AuthFeaturesIdParams {
  authFeaturesId: number;
}

export interface AddSysAuthFeaturesParams {
  mainProductId: number,
  subProductId: number,
  authFeaturesName: string,
  authFeaturesType: number,
  authParentFeaturesId: number,
  authFeaturesWord: string,
  belongBy: number,
  usedAfterExpiration: number,
  isRequired: number,
  organizationArray: number[],
  menusIcon?: { uncheckIcon: string, checkIcon: string }
}

export interface FindSysAuthApiPageParams {
  authApiName: string;
}

export interface UpdateSysAuthFeaturesParams extends AddSysAuthFeaturesParams, AuthFeaturesIdParams { }

export interface AddSysAuthFeaturesApiJoinParams {
  authApiId: number;
  authFeaturesId: number;
}

export interface OrderBySysAuthFeaturesParams {
  oldAuthFeaturesId: number,
  newAuthFeaturesId: number,
  direction: number,
}

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
}

// 查询权限列表
export const findSysAuthFeaturesTree = (params: MainProductIdParams) => {
  return get('/saasoperation/sysAuthFeatures/findSysAuthFeaturesTree', params);
}

//权限排序
export const orderBySysAuthFeatures = (params: OrderBySysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/orderBySysAuthFeatures', params);
}

// 查询子产品列表
export const findSysSubProductList = (params: MainProductIdParams) => {
  return get('/saasoperation/sysSubProduct/findSysSubProductList', params);
}
//查询应用列表
export const findSysMainProductAppList = (params: MainProductIdParams) => {
  return get('/saasoperation/sysMainProductApp/findProductAppListByMainProductId', params);
}
// 添加权限
export const addSysAuthFeatures = (params: AddSysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/addSysAuthFeatures', params);
}

// 修改权限
export const updateSysAuthFeatures = (params: UpdateSysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/updateSysAuthFeatures', params);
}

// 删除权限
export const deleteSysAuthFeatures = (params: AuthFeaturesIdParams) => {
  return post('/saasoperation/sysAuthFeatures/deleteSysAuthFeatures', params);
}

// API列表 权限下的
export const findSysAuthFeaturesApiJoinPage = (params: AuthFeaturesIdParams) => {
  return get('/saasoperation/sysAuthFeaturesApiJoin/findSysAuthFeaturesApiJoinPage', { ...params, currentPage: 1, pageSize: 999 });
}

// 页面列表 权限下的
export const findSysAuthFeaturesPagePage = (params: AuthFeaturesIdParams) => {
  return get('/saasoperation/sysAuthFeaturesPage/findSysAuthFeaturesPagePage', { ...params, currentPage: 1, pageSize: 999 });
}

// 接口全列表分页
export const findSysAuthApiPage = ({ current, pageSize }: PaginatedParams[0],
  formData: FindSysAuthApiPageParams) => {
  return get('/saasoperation/sysAuthApi/findSysAuthApiPage', {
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

// 页面列表
export const findSysFrontPagePage = ({ current, pageSize }: PaginatedParams[0],
  formData: { authFeaturesId: string }) => {
  return get('/saasoperation/sysFrontPage/findSysFrontPagePage', {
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
// 添加api
export const addSysAuthFeaturesApiJoin = (params: AddSysAuthFeaturesApiJoinParams) => {
  return post('/saasoperation/sysAuthFeaturesApiJoin/addSysAuthFeaturesApiJoin', params);
}

// 添加页面
export const addSysAuthFeaturesPage = (params: { authFeaturesId: number, pageId: number }) => {
  return post('/saasoperation/sysAuthFeaturesPage/addSysAuthFeaturesPage', params);
}
// 删除api
export const deleteSysAuthFeaturesApiJoin = (params: { authFeaturesApiJoinId: number }) => {
  return post('/saasoperation/sysAuthFeaturesApiJoin/deleteSysAuthFeaturesApiJoin', params);
}

// 删除页面
export const deleteSysAuthFeaturesPage = (params: { authFeaturesPageId: number }) => {
  return post('/saasoperation/sysAuthFeaturesPage/deleteSysAuthFeaturesPage', params);
}
// 递归添加字段 用于Tree组件使用
export const mapTree = (data: any) => {
  data.map((items: any) => {
    items.key = items.authFeaturesId
    items.title = items.authFeaturesName
    items.children = items.sysAuthFeaturesQueryVos
    delete items.sysAuthFeaturesQueryVos
    if (items.children && items.children.length) {
      mapTree(items.children)
    }
  })
  return data
};

// 递归添加字段 用于Tree组件使用
export const getParentItem = (data: any, parentId: number): any => {
  for (let items of data) {
    if (items.authFeaturesId === parentId) {
      return items
    } else {
      if (items.children && items.children.length) {
        const value = getParentItem(items.children, parentId)
        if (value) {
          return value
        }
      }
    }
  }
};

// 权限类型列表
export const authTypeList: { id: number, name: string }[] = [
  {
    id: -1,
    name: '顶级菜单'
  },
  {
    id: 0,
    name: '一级菜单'
  },
  {
    id: 1,
    name: '二级菜单'
  },
  {
    id: 2,
    name: '三级菜单'
  },
  {
    id: 3,
    name: '四级菜单'
  },
  {
    id: 4,
    name: '功能'
  },
  {
    id: 5,
    name: '五级菜单'
  },
  {
    id: 6,
    name: '应用'
  }
]

// 权限类型列表
export const organizationList: { value: number, label: string }[] = [
  {
    value: 0,
    label: '品牌商'
  },
  {
    value: 1,
    label: '经销商'
  },
  {
    value: 2,
    label: '门店'
  },
  {
    value: 3,
    label: '网店'
  },
  {
    value: 4,
    label: '仓库'
  }
]