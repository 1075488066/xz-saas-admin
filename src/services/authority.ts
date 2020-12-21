import { fetchGet, get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { DataNode } from 'antd/es/tree';

export interface MainProductIdParams {
  mainProductId: number;
}

export interface AuthFeaturesIdParams {
  authFeaturesId: number;
}

export interface AddSysAuthFeaturesParams {
  mainProductId: number;
  subProductId: number;
  authFeaturesName: string;
  authFeaturesType: number;
  authParentFeaturesId: number;
  authFeaturesWord: string;
  belongBy: number;
  usedAfterExpiration: number;
  isRequired: number;
  organizationArray: number[];
  menusIcon?: { uncheckIcon: string; checkIcon: string };
}

export interface FindSysAuthApiPageParams {
  authApiName: string;
}

export interface UpdateSysAuthFeaturesParams
  extends AddSysAuthFeaturesParams,
    AuthFeaturesIdParams {}

export interface AddSysAuthFeaturesApiJoinParams {
  authApiId: number;
  authFeaturesId: number;
}

export interface OrderBySysAuthFeaturesParams {
  oldAuthFeaturesId: number;
  newAuthFeaturesId: number;
  direction: number;
}

// 查询主产品列表
export const findSysMainProductList = () => {
  return get('/saasoperation/sysMainProduct/findSysMainProductList');
};

// 查询权限列表
export const findSysAuthFeaturesTree = (params: MainProductIdParams) => {
  return get('/saasoperation/sysAuthFeatures/findSysAuthFeaturesTree', params);
};

// 权限排序
export const orderBySysAuthFeatures = (params: OrderBySysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/orderBySysAuthFeatures', params);
};

// 查询子产品列表
export const findSysSubProductList = (params: MainProductIdParams) => {
  return get('/saasoperation/sysSubProduct/findSysSubProductList', params);
};
// 查询应用列表
export const findSysMainProductAppList = (params: MainProductIdParams) => {
  return get('/saasoperation/sysMainProductApp/findProductAppListByMainProductId', params);
};
// 添加权限
export const addSysAuthFeatures = (params: AddSysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/addSysAuthFeatures', params);
};

// 修改权限
export const updateSysAuthFeatures = (params: UpdateSysAuthFeaturesParams) => {
  return post('/saasoperation/sysAuthFeatures/updateSysAuthFeatures', params);
};

// 删除权限
export const deleteSysAuthFeatures = (params: AuthFeaturesIdParams) => {
  return post('/saasoperation/sysAuthFeatures/deleteSysAuthFeatures', params);
};

// API列表 权限下的
export const findSysAuthFeaturesApiJoinPage = (params: AuthFeaturesIdParams) => {
  return get('/saasoperation/sysAuthFeaturesApiJoin/findSysAuthFeaturesApiJoinPage', {
    ...params,
    currentPage: 1,
    pageSize: 999,
  });
};

// 页面列表 权限下的
export const findSysAuthFeaturesPagePage = (params: AuthFeaturesIdParams) => {
  return get('/saasoperation/sysAuthFeaturesPage/findSysAuthFeaturesPagePage', {
    ...params,
    currentPage: 1,
    pageSize: 999,
  });
};

// 接口全列表分页
export const findSysAuthApiPage = (
  { current, pageSize }: PaginatedParams[0],
  formData: FindSysAuthApiPageParams,
) => {
  return get('/saasoperation/sysAuthApi/findSysAuthApiPage', {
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

// 页面列表
export const findSysFrontPagePage = (
  { current, pageSize }: PaginatedParams[0],
  formData: { authFeaturesId: string },
) => {
  return get('/saasoperation/sysFrontPage/findSysFrontPagePage', {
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
// 添加api
export const addSysAuthFeaturesApiJoin = (params: AddSysAuthFeaturesApiJoinParams) => {
  return post('/saasoperation/sysAuthFeaturesApiJoin/addSysAuthFeaturesApiJoin', params);
};

// 添加页面
export const addSysAuthFeaturesPage = (params: { authFeaturesId: number; pageId: number }) => {
  return post('/saasoperation/sysAuthFeaturesPage/addSysAuthFeaturesPage', params);
};
// 删除api
export const deleteSysAuthFeaturesApiJoin = (params: { authFeaturesApiJoinId: number }) => {
  return post('/saasoperation/sysAuthFeaturesApiJoin/deleteSysAuthFeaturesApiJoin', params);
};

// 删除页面
export const deleteSysAuthFeaturesPage = (params: { authFeaturesPageId: number }) => {
  return post('/saasoperation/sysAuthFeaturesPage/deleteSysAuthFeaturesPage', params);
};
// 递归添加字段 用于Tree组件使用
export const mapTree = (data: any, parent?: any) => {
  data.forEach((items: any) => {
    items.key = items.authFeaturesId || items.authFeaturesWord;
    /** 未配置 */
    if (!items.authFeaturesId) {
      items.title = `未配置（${items.pageconfigFuncName}）`;
    } else if (items.authFeaturesType === 4) {
      items.title = `${items.authFeaturesName}（${items.pageconfigFuncName}）`;
    } else {
      items.title = items.authFeaturesName;
    }
    items.children = items.sysAuthFeaturesQueryVos;
    items.$parentNode = parent;
    delete items.sysAuthFeaturesQueryVos;
    if (items.children && items.children.length) {
      mapTree(items.children, items);
    }
  });
  return data;
};

// 递归添加字段 用于Tree组件使用
export const getParentItem = (data: any, parentId: number): any => {
  for (const items of data) {
    if (items.authFeaturesId === parentId) {
      return items;
    }
    if (items.children && items.children.length) {
      const value = getParentItem(items.children, parentId);
      if (value) {
        return value;
      }
    }
  }
};

// 权限类型列表
export const authTypeList: { id: number; name: string }[] = [
  {
    id: -1,
    name: '顶级菜单',
  },
  {
    id: 0,
    name: '一级菜单',
  },
  {
    id: 1,
    name: '二级菜单',
  },
  {
    id: 2,
    name: '三级菜单',
  },
  {
    id: 3,
    name: '四级菜单',
  },
  {
    id: 4,
    name: '功能',
  },
  {
    id: 5,
    name: '五级菜单',
  },
  {
    id: 6,
    name: '应用',
  },
];

// 权限类型列表
export const organizationList: { value: number; label: string }[] = [
  {
    value: 0,
    label: '品牌商',
  },
  {
    value: 1,
    label: '经销商',
  },
  {
    value: 2,
    label: '门店',
  },
  {
    value: 3,
    label: '网店',
  },
  {
    value: 4,
    label: '仓库',
  },
];

export interface FindSysAuthFeaturesTreeParams {
  /** 主产品id */
  mainProductId: number;
}

export interface FindSysAuthFeaturesTreeRes {
  /** 权限功能ID */
  authFeaturesId: number;
  /** 主产品id */
  mainProductId: number;
  /** 子产品ID */
  subProductId: number;
  /** 权限功能名称 */
  authFeaturesName: string;
  /** 权限功能类型 0一级菜单1二级菜单2三级菜单3四级菜单4功能5五级菜单6应用 */
  authFeaturesType: number;
  /** 父级权限功能ID 本身就是父级则为-1 */
  authParentFeaturesId: number;
  /** 是否品牌商权限功能 0否 1 是 */
  isBrandOwner: number;
  /** 是否经销商权限功能 0否 1 是 */
  isDealer: number;
  /** 是否门店店(线下店)权限 0否 1 是 */
  isOfflinestore: number;
  /** 是否网店权限功能 0否 1 是 */
  isOnlinestore: number;
  /** 是否仓库权限功能 0否 1 是 */
  isWarehouse: number;
  /** 应用场所 0超管专属 1角色管理 2后端控制 */
  belongBy: number;
  /** 服务过期是否禁用 0否1是 */
  usedAfterExpiration: number;
  /** 是否必选 0否1是 */
  isRequired: number;
  /** 排序 */
  orderBy: string;
  /** 未选中图标 */
  uncheckIcon: string;
  /** 选中图标 */
  checkIcon: string;
  /** 页面路径 */
  pagePath: string;
  /** 前端禁止访问 0否 1是 */
  frontLimit: number;
  /** 是否页面 0否 1是 2转跳页面 */
  isPage: number;
  /** 绑定页面（页面使用） */
  pageconfigDataId: number;
  /** 关联的权限ID（跳转页面使用） */
  linkFeaturesId: number;
  /** 功能ID（功能使用） */
  pageconfigFuncId: number;
  /** 子产品识别码 */
  subProductWord: string;
  /** 页面名称 */
  pageconfigDataName: string;
  /** 跳转页面名称 */
  jumpPageName: string;
  /** 子节点 */
  sysAuthFeaturesQueryVos: FindSysAuthFeaturesTreeRes[];
}

// 查询权限列表
export const findSysAuthFeaturesTreeNew = (params: FindSysAuthFeaturesTreeParams) => {
  return fetchGet<FindSysAuthFeaturesTreeRes[]>(
    '/saasoperation/sysAuthFeatures/findSysAuthFeaturesTree',
    params,
  );
};

// 转换树
export function convertToTreeData(
  data: FindSysAuthFeaturesTreeRes[],
  parent?: FindSysAuthFeaturesTreeRes,
): DataNode[] {
  return data.map((item) => {
    const result = {
      ...item,
      key: item.authFeaturesId,
      title: item.authFeaturesName,
      $parentNode: parent,
    } as DataNode;
    if (item.sysAuthFeaturesQueryVos && item.sysAuthFeaturesQueryVos.length) {
      result.children = convertToTreeData(item.sysAuthFeaturesQueryVos, item);
    }
    return result;
  });
}

export interface TreeCondition {
  key?: string;
}

// 过滤树
export function filterTreeDataByCondition(
  treeData: DataNode[],
  condition: TreeCondition,
  currentAuthFeaturesId: number,
): DataNode[] {
  const { key } = condition;

  function filter(tree: DataNode[]): DataNode[] {
    return tree.filter((node) => {
      const nodeInfo = (node as unknown) as FindSysAuthFeaturesTreeRes;
      const keyCondition =
        !key || (nodeInfo.authFeaturesName && nodeInfo.authFeaturesName.indexOf(key) > -1);
      if (node.children && node.children.length) {
        const children = filter(node.children);
        if (children && children.length > 0) {
          node.children = children;
          return true;
        }
      }
      if (
        nodeInfo.isPage === 1 &&
        keyCondition &&
        (!currentAuthFeaturesId || nodeInfo.authFeaturesId !== currentAuthFeaturesId)
      ) {
        /** 删除页面节点下的功能菜单列表 */
        delete node.children;
        return true;
      }
      return false;
    });
  }
  return filter(treeData);
}
