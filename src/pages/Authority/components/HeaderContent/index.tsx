import React, { useRef } from 'react';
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

const HeaderContent = ({ state, dispatch }: any) => {
  const { currentNode, currentProduct } = state;
  const detailDialog: any = useRef(null);
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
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
        <Button type="primary" onClick={handleAdd}>
          新增
        </Button>
        {currentNode?.authFeaturesId && (
          <Button type="primary" onClick={handleEdit}>
            编辑
          </Button>
        )}
        {currentNode?.authFeaturesId && (
          <Popconfirm onConfirm={handleDel} title="是否要删除此节点,不可恢复!">
            <Button>删除</Button>
          </Popconfirm>
        )}
      </Space>

      <DetailDialog ref={detailDialog} state={state} dispatch={dispatch} onChange={handleChange} />
    </div>
  );
};

export default HeaderContent;
