import React, { useImperativeHandle, useState, useEffect } from 'react';
import { Modal, Button } from 'antd';
import { StoreValue } from '../../../store';
import Detail from './detail';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}
const PageDialog = ({ state, dispatch }: PorpsValue, ref: any) => {
  const { currentNode } = state;
  const [visible, setVisible] = useState(false);

  useEffect(() => {}, [visible]);
  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  // 点击确定按钮
  const handleOk = () => {
    setVisible(false);
  };

  return (
    <Modal
      title={'当前权限:' + (currentNode?.authFeaturesName || currentNode?.mainProductName)}
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={1100}
      maskClosable={false}
      destroyOnClose
      bodyStyle={{
        height: 624,
      }}
      footer={[
        <Button type="primary" key="ok" onClick={handleOk}>
          完成
        </Button>,
      ]}
    >
      <Detail state={state} dispatch={dispatch} />
    </Modal>
  );
};

export default React.forwardRef(PageDialog);
