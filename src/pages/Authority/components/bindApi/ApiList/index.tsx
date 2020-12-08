import React, { useRef } from 'react';
import { Button, message } from 'antd';
import { StoreValue } from '../../../store';
import ApiDialog from '../ApiDialog';
import CurrentApiList from '../CurrentApiList';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}
const ApiList = ({ state, dispatch }: PorpsValue) => {
  const { currentNode } = state;
  const apiDialog: any = useRef();
  const handleShowModal = () => {
    if (!currentNode || !currentNode.authFeaturesId) {
      message.warning('请先选择权限!');
      return;
    }
    apiDialog.current.open();
  };
  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          onClick={handleShowModal}
          disabled={currentNode?.authFeaturesType !== 4}
        >
          绑定接口
        </Button>
      </div>
      <CurrentApiList state={state} dispatch={dispatch} />
      <ApiDialog ref={apiDialog} state={state} dispatch={dispatch}></ApiDialog>
    </div>
  );
};
export default ApiList;
