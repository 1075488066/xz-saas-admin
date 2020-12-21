import React, { useCallback, useImperativeHandle, useMemo, useState } from 'react';
import { Form, Tree } from 'antd';
import { useRequest } from 'ahooks';
import {
  findSysAuthFeaturesTreeNew,
  convertToTreeData,
  filterTreeDataByCondition,
  FindSysAuthFeaturesTreeRes,
  TreeCondition,
} from '@/services/authority';
import QueryForm from './QueryForm';

export interface SelectJumpPageRef {
  getLinkFeaturesInfo: () => FindSysAuthFeaturesTreeRes | undefined;
}

interface IProps {
  /** 跳转关联页面的id */
  linkFeaturesId?: number;
  /** 主产品id */
  mainProductId: number;
  /** 当前编辑的权限id  */
  currentAuthFeaturesId: number;
}

const SelectJumpPage: React.ForwardRefRenderFunction<SelectJumpPageRef, IProps> = (
  { linkFeaturesId, mainProductId, currentAuthFeaturesId },
  ref,
) => {
  const [form] = Form.useForm<TreeCondition>();
  const [linkFeaturesInfo, setLinkFeaturesInfo] = useState<FindSysAuthFeaturesTreeRes>();
  const [condition, setCondition] = useState<TreeCondition>({} as TreeCondition);

  // 获取树状列表
  const treeRes = useRequest(findSysAuthFeaturesTreeNew, {
    initialData: [],
    defaultParams: [{ mainProductId }],
    formatResult: (res) => res.data,
  });

  const treeData = useMemo(() => {
    if (treeRes.data) {
      return convertToTreeData(treeRes.data);
    }
    return [];
  }, [treeRes.data]);

  const filterTreeData = useMemo(() => {
    return filterTreeDataByCondition(treeData, condition, currentAuthFeaturesId);
  }, [treeData, condition]);

  const handleSelect = useCallback((selectedKeys, e: any) => {
    setLinkFeaturesInfo(e.node);
  }, []);

  const handleSearch = useCallback(() => {
    setCondition(form.getFieldsValue());
  }, [form]);

  useImperativeHandle(ref, () => {
    return {
      getLinkFeaturesInfo: () => linkFeaturesInfo,
    };
  });

  return (
    <div>
      <QueryForm form={form} search={handleSearch} />
      {filterTreeData && filterTreeData.length ? (
        <Tree
          className="draggable-tree"
          draggable={false}
          blockNode
          defaultExpandAll
          treeData={filterTreeData}
          onSelect={handleSelect}
        />
      ) : null}
    </div>
  );
};

export default React.forwardRef(SelectJumpPage);
