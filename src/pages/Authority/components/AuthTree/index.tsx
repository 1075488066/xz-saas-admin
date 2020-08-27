import React from 'react';
import { Tree, Empty, Spin } from 'antd';
import { StoreValue } from '../../store';
import { Key, EventDataNode, DataNode } from 'node_modules/rc-tree/lib/interface';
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
    if (startNode.authFeaturesType !== endNode.authFeaturesType) {
      return;
    }
  };
  return (
    <div>
      <Spin spinning={treeLoading}>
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
