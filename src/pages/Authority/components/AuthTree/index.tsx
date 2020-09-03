import React from 'react';
import { Tree, Empty, Spin, message } from 'antd';
import { useRequest } from 'ahooks';
import { StoreValue } from '../../store';
import { Key, EventDataNode, DataNode } from 'node_modules/rc-tree/lib/interface';
import { orderBySysAuthFeatures, findSysAuthFeaturesTree, mapTree } from '@/services/authority';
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
}
const AuthTree = ({ state, dispatch }: PorpsValue) => {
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
  const handleSelect = (selectedKeys: Key[], e: TreeSelect) => {
    dispatch({
      type: 'setCurrentNode',
      value: e.node.selected ? currentProduct : e.node,
    });
    if (e.node.selected) {
      dispatch({
        type: 'setCurrentApiList',
        value: [],
      });
    }
  };
  const handleDrop = (info: TreeDrop) => {
    const startNode: any = info.dragNode;
    const endNode: any = info.node;
    const dropPos: any = endNode.props.pos;
    const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1]) + 1;
    // 拖动节点的菜单类型 === 目标节点的菜单类型 或者 拖动节点的菜单类型-1(父节点的类型) === 目标节点的类型 && 目标位置为 1
    if (
      startNode.authFeaturesType === endNode.authFeaturesType ||
      (startNode.authFeaturesType - 1 === endNode.authFeaturesType && dropPosition === 1)
    ) {
      console.log(startNode.title, endNode.title, dropPosition);
      sortAuthTree.run({
        oldAuthFeaturesId: startNode.authFeaturesId,
        newAuthFeaturesId: endNode.authFeaturesId,
        direction: dropPosition,
      });
    } else {
      message.warning('请不要跨级拖动');
      return;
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
