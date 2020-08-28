import React, { useImperativeHandle, useState, useEffect, useRef } from 'react';
import { Modal, message } from 'antd';
import { useRequest } from 'ahooks';
import Detail from './detail';
import { addAccountUser, AddAccountUserParams } from '@/services/userInfo';
interface UserDetailProps {
  onChange: () => void;
}
const UserDetail = ({ onChange }: UserDetailProps, ref: any) => {
  const [visible, setVisible] = useState(false);
  const detail: any = useRef();
  useEffect(() => {
    if (!visible && detail.current) {
      detail.current.form.resetFields();
    }
  }, [visible]);
  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });
  const addUser = useRequest(addAccountUser, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      setVisible(false);
      onChange();
    },
  });
  const handleOk = () => {
    detail.current.form.validateFields().then((values: AddAccountUserParams) => {
      addUser.run(values);
    });
  };

  return (
    <Modal
      title={'添加用户'}
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={700}
      maskClosable={false}
      destroyOnClose
      bodyStyle={{
        height: 100,
      }}
    >
      <Detail ref={detail} />
    </Modal>
  );
};

export default React.forwardRef(UserDetail);
