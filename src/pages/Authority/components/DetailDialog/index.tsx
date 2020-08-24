import React, { useImperativeHandle, useState, useRef } from 'react';
import { Modal } from 'antd';
import Detail from './detail';

const DetailDialog = (props: any, ref: any) => {
  const [visible, setVisible] = useState(false);
  const detail = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  // 点击确定按钮
  const handleOk = () => {
    // let linkInfo = detail.current.getLinkInfo();
    // if (linkInfo) {
    //   onChange(linkInfo);
    //   setVisible(false);
    // } else {
    //   return message.error('请选择链接~');
    // }
  };

  return (
    <Modal
      title="新增权限"
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={960}
      maskClosable={false}
      destroyOnClose
      bodyStyle={{
        height: 624,
      }}
    >
      <Detail ref={detail} />
    </Modal>
  );
};

export default React.forwardRef(DetailDialog);
