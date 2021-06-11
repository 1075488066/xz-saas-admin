import React from 'react';
import { Tree, Empty, Spin, message } from 'antd';
import { useRequest } from 'ahooks';
import { Key, EventDataNode, DataNode } from 'rc-tree/lib/interface';
import { orderBySysAuthFeatures, findSysAuthFeaturesTree, mapTree } from '@/services/authority';
import { StoreValue } from '../../store';
import { HeaderContentRef } from '../HeaderContent/index';

interface TreeSelect {
  event: 'select';
  selected: boolean;
  node: EventDataNode;
  selectedNodes: DataNode[];
  nativeEvent: MouseEvent;
}
interface TreeDrop {
  event: React.MouseEvent;
  node: EventDataNode;
  dragNode: EventDataNode;
  dragNodesKeys: Key[];
  dropPosition: number;
  dropToGap: boolean;
}
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
  headerContentRef: React.RefObject<HeaderContentRef>;
}
const AuthTree: React.FC<PorpsValue> = ({ state, dispatch, headerContentRef }) => {
  const { authTree, treeLoading, currentProduct } = state;
  const sortAuthTree = useRequest(orderBySysAuthFeatures, {
    manual: true,
    onSuccess: (res) => {
      authFeaturesTree.run({ mainProductId: currentProduct.mainProductId });
    },
  });
  // 获取树状列表
  const authFeaturesTree = useRequest(findSysAuthFeaturesTree, {
    manual: true,
    formatResult: (res) => res.data,
    onSuccess: (res) => {
      let list = mapTree(res);
      dispatch({
        type: 'setAuthTree',
        value: list,
      });
    },
  });
  const handleSelect = (selectedKeys: Key[], e: any) => {
    let isNoSet = false;
    let currentNode: any;
    if (e.node.selected) {
      currentNode = currentProduct;
    } else if (e.node.authFeaturesId) {
      currentNode = e.node;
    } else {
      console.log(e.node);
      currentNode = e.node.$parentNode;
      isNoSet = true;
    }
    dispatch({
      type: 'setCurrentNode',
      value: currentNode,
    });
    dispatch({
      type: 'setIsNoSet',
      value: { isNoSet, noSetNode: isNoSet ? e.node : null },
    });
    if (e.node.selected) {
      dispatch({
        type: 'setCurrentApiList',
        value: [],
      });
    }
    // 如果选中了未编辑的功能则直接弹出编辑框
    if (isNoSet) {
      headerContentRef.current?.openAddDialog();
    }
  };
  const handleDrop = (info: TreeDrop) => {
    const startNode: any = info.dragNode;
    const endNode: any = info.node;
    const dropPos: any = endNode.props.pos.split('-');
    const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1]) + 1;
    // 拖动节点的菜单类型 === 目标节点的菜单类型 或者 拖动节点的菜单类型-1(父节点的类型) === 目标节点的类型 && 目标位置为 1
    if (
      (startNode.authFeaturesType === endNode.authFeaturesType && dropPosition !== 1) ||
      (startNode.authFeaturesType - 1 === endNode.authFeaturesType && dropPosition === 1)
    ) {
      sortAuthTree.run({
        oldAuthFeaturesId: startNode.authFeaturesId,
        newAuthFeaturesId: endNode.authFeaturesId,
        direction: dropPosition,
      });
    } else {
      message.warning('请不要跨级拖动');
    }
  };
  return (
    <div>
      <Spin spinning={treeLoading || sortAuthTree.loading}>
        {authTree.length > 0 ? (
          <Tree
            className="draggable-tree"
            draggable
            blockNode
            treeData={authTree}
            onSelect={handleSelect}
            onDrop={handleDrop}
          />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Spin>
    </div>
  );
};

export default AuthTree;
