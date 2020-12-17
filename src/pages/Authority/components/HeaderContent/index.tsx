import React, { useMemo, useRef, useImperativeHandle } from 'react';
import { Select, Space, Button, message, Popconfirm } from 'antd';
import { useRequest } from 'ahooks';
import {
  findSysMainProductList,
  findSysAuthFeaturesTree,
  mapTree,
  deleteSysAuthFeatures,
  getParentItem,
} from '@/services/authority';
import DetailDialog from '../DetailDialog';

const renderOptions = (list: any = [], id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};

export interface HeaderContentRef {
  openAddDialog: () => void;
}

const HeaderContent: React.ForwardRefRenderFunction<HeaderContentRef, any> = (
  { state, dispatch },
  ref,
) => {
  const { currentNode, currentProduct, isNoSet } = state;
  const detailDialog: any = useRef(null);

  // 加载主产品下拉列表
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  // 获取树状列表,  如果有currentNode 则取一下最近的数据
  const authFeaturesTree = useRequest(findSysAuthFeaturesTree, {
    manual: true,
    formatResult: (res) => res.data,
    onSuccess: (res) => {
      let list = mapTree(res);
      dispatch({
        type: 'setAuthTree',
        value: list,
      });
      if (currentNode && currentNode.authFeaturesId) {
        let item = getParentItem(list, currentNode.authFeaturesId);
        dispatch({
          type: 'setCurrentNode',
          value: item,
        });
      }
    },
  });

  // 删除
  const deleteAuth = useRequest(deleteSysAuthFeatures, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      dispatch({
        type: 'setCurrentNode',
        value: currentProduct,
      });
      authFeaturesTree.refresh();
    },
  });

  // 选择节点
  const handleSelect = (id: any) => {
    const item = mainProductList.data.filter((d: any) => d.mainProductId === id)[0];
    dispatch({
      type: 'setTreeLoading',
      value: true,
    });
    dispatch({
      type: 'setCurrentProduct',
      value: item,
    });
    authFeaturesTree.run({ mainProductId: id });
  };

  const disabledAdd = useMemo(() => {
    // currentNode： 下拉框 或者 数
    if (!currentNode) return true;
    // 当前已是功能节点,不可继续添加
    if (currentNode.authFeaturesType === 4) return true;
    // 当前已是五级非页面的菜单,不可继续添加
    if (currentNode.isPage === 0 && currentNode.authFeaturesType === 5) return true;
    // 如果是页面的情况下，只有在3级菜单的情况下才展示新增按钮
    if (currentNode.isPage === 1 && currentNode.authFeaturesType !== 2) return true;
    // 如果是链接类型就不展示
    if (currentNode.isPage === 2) return true;
    return false;
  }, [currentNode]);

  const handleAdd = () => {
    if (!currentNode) {
      message.warning('请先选择系统或权限!');
      return;
    }
    if (currentNode.authFeaturesType === 4) {
      message.warning('当前已是功能节点,不可继续添加!');
      return;
    }
    if (currentNode.authFeaturesType === 5 && currentNode.isPage === 0) {
      message.warning('当前已是五级菜单,不可继续添加!');
      return;
    }
    detailDialog.current.open();
  };
  const handleEdit = () => {
    dispatch({
      type: 'setIsEdit',
      value: true,
    });
    detailDialog.current.open();
  };
  const handleChange = () => {
    authFeaturesTree.refresh();
  };
  const handleDel = () => {
    deleteAuth.run({
      authFeaturesId: currentNode.authFeaturesId,
    });
  };

  // 对外提供打开新增弹窗的功能
  useImperativeHandle(ref, () => {
    return {
      openAddDialog: () => {
        detailDialog.current.open();
      },
    };
  });

  return (
    <div className="">
      <Space size={16}>
        <Select
          style={{ width: 240 }}
          placeholder="请选择系统"
          loading={mainProductList.loading}
          onChange={handleSelect}
        >
          {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
        </Select>
        {!isNoSet && (
          <Button disabled={disabledAdd} type="primary" onClick={handleAdd}>
            新增
          </Button>
        )}
        {/* 选中未设置功能菜单的情况下，currentNode是父级，这个时候需要隐藏编辑按钮 */}
        {!!currentNode?.authFeaturesId && !isNoSet && (
          <Button type="primary" onClick={handleEdit}>
            编辑
          </Button>
        )}
        {!!currentNode?.authFeaturesId && !isNoSet && (
          <Popconfirm onConfirm={handleDel} title="是否要删除此节点,不可恢复!">
            <Button>删除</Button>
          </Popconfirm>
        )}
      </Space>

      <DetailDialog ref={detailDialog} state={state} dispatch={dispatch} onChange={handleChange} />
    </div>
  );
};

export default React.forwardRef(HeaderContent);
