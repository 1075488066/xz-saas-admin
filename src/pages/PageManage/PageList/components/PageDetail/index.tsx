import React, { useImperativeHandle, useState, useEffect, useRef } from 'react';
import { Modal, message } from 'antd';
import { useRequest } from 'ahooks';
import Detail from './detail';
import {
  addPage,
  updatePage,
  AddPageParams,
  UpdatePageParams,
  TableListItem,
} from '@/services/pageList';
interface UserDetailProps {
  onChange: () => void;
}
const UserDetail = ({ onChange }: UserDetailProps, ref: any) => {
  const [visible, setVisible] = useState(false);
  const [editInfo, setEditInfo]: any = useState(null);
  const detail: any = useRef();
  useEffect(() => {
    if (!visible && detail.current) {
      detail.current.form.resetFields();
    }
  }, [visible]);
  useImperativeHandle(ref, () => {
    return {
      open: (record: TableListItem) => {
        setVisible(true);
        setEditInfo(record);
      },
      close: () => onClose(),
    };
  });
  const handleAddPage = useRequest(addPage, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      onChange();
      onClose();
    },
  });
  const handleUpdatePage = useRequest(updatePage, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      onChange();
      onClose();
    },
  });
  const handleOk = () => {
    detail.current.form.validateFields().then((values: AddPageParams) => {
      if (editInfo) {
        handleUpdatePage.run({ ...values, pageId: editInfo.pageId });
      } else {
        handleAddPage.run(values);
      }
    });
  };
  const onClose = () => {
    setVisible(false);
    setEditInfo(null);
    detail.current.form.resetFields();
  };
  return (
    <Modal
      title={editInfo ? '修改页面' : '添加页面'}
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={onClose}
      width={500}
      maskClosable={false}
      destroyOnClose
    >
      <Detail ref={detail} editInfo={editInfo} />
    </Modal>
  );
};

export default React.forwardRef(UserDetail);
