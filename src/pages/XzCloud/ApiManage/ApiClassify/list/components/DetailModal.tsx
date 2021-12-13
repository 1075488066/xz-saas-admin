import React, { forwardRef, useCallback, useContext, useImperativeHandle, useState } from 'react';
import { Modal, Form, Input, message, TreeSelect } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import { saasoperationOpenMessageTypeAdd } from '../../service';
import Context from './Context';

const formItemLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 19,
  },
};

export interface DetailModalRefProps {
  open: (record?, type?) => void;
  close: () => void;
}

interface IProps {
  onChange?: () => void;
}

const DetailModal: React.ForwardRefRenderFunction<DetailModalRefProps, IProps> = (
  { onChange },
  ref,
) => {
  const { visible, handleOpen, handleClose } = useModalState({
    afterOpen(record, type) {
      setInfo({ ...record, type });
      if (record) {
        if (type == 'edit') {
          form.setFieldsValue({
            ...record,
          });
        } else {
          form.setFieldsValue({
            messageTypeParentId: record.messageTypeId,
          });
        }
      }
    },
    beforeClose: () => {
      form.resetFields();
      setInfo({});
    },
  });
  const [form] = Form.useForm<any>();
  // 添加
  const [info, setInfo] = useState({} as any);
  const { typelist } = useContext(Context);
  const { run: addRun, loading: addLoading } = useRequest(saasoperationOpenMessageTypeAdd, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功');
    },
  });

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    if (info.type == 'add') {
      await addRun(values);
    } else {
      await addRun({
        ...values,
        messageTypeId: info.messageTypeId,
      });
    }
    onChange?.();
    handleClose();
  }, [addRun, form, handleClose, info.messageTypeId, info.type, onChange]);

  /** 对外提供功能 */
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
  }));

  return (
    <Modal
      title={info?.type == 'add' ? '添加分类' : '编辑分类'}
      width={500}
      visible={visible}
      onCancel={handleClose}
      onOk={handleOk}
      maskClosable={false}
      confirmLoading={addLoading}
    >
      <Form form={form} {...formItemLayout} initialValues={{}}>
        <Form.Item
          required
          label="分类名称"
          name="messageTypeName"
          rules={[{ required: true, message: '分类名称不能为空' }]}
        >
          <Input placeholder="请输入分类名称" />
        </Form.Item>
        <Form.Item name="messageTypeParentId" label="上级类目">
          <TreeSelect
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            treeData={[
              ...typelist,
              {
                title: '没有上级',
                value: -1,
                key: -1,
              },
            ]}
            placeholder="请选择上级类目"
            disabled={(info.type == 'add' && info.messageTypeId) || info.type == 'edit'}
            treeDefaultExpandAll
            allowClear
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
