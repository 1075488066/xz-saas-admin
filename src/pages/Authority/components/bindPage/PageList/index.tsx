import React, { useRef } from 'react';
import { Button, message } from 'antd';
import { StoreValue } from '../../../store';
import PageDialog from '../PageDialog';
import CurrentPageList from '../CurrentPageList';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}
const PageList = ({ state, dispatch }: PorpsValue) => {
  const { currentNode } = state;
  const pageDialog: any = useRef();
  const handleShowModal = () => {
    if (!currentNode || !currentNode.authFeaturesId) {
      message.warning('请先选择权限!');
      return;
    }
    pageDialog.current.open();
  };
  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          onClick={handleShowModal}
          disabled={currentNode?.authFeaturesType !== 4}
        >
          绑定页面
        </Button>
      </div>
      <CurrentPageList state={state} dispatch={dispatch} />
      <PageDialog ref={pageDialog} state={state} dispatch={dispatch}></PageDialog>
    </div>
  );
};
export default PageList;
