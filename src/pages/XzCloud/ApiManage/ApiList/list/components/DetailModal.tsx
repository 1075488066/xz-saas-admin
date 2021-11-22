import React, { forwardRef, useCallback, useImperativeHandle } from 'react';
import { Modal, Form, Input, message } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import BaseSelect from '@/components/BaseSelect';
import AreaCode from '@/constant/AreaCode';
import type { CreateUserInfoParams } from '../../service';
import { createUserInfo } from '../../service';

const formItemLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 19,
  },
};

export interface DetailModalRefProps {
  open: () => void;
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
    beforeClose: () => {
      form.resetFields();
    },
  });
  const [form] = Form.useForm<CreateUserInfoParams>();

  // 添加
  const { run: addRun, loading: addLoading } = useRequest(createUserInfo, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功');
    },
  });

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    // 新增
    await addRun(values);
    onChange?.();
    handleClose();
  }, [addRun, form, handleClose, onChange]);

  /** 对外提供功能 */
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
  }));

  return (
    <Modal
      title="创建平台用户"
      width={500}
      visible={visible}
      onCancel={handleClose}
      onOk={handleOk}
      maskClosable={false}
      confirmLoading={addLoading}
    >
      <Form
        form={form}
        {...formItemLayout}
        initialValues={{
          /** 区号 */
          mobileAreaNo: '+86',
        }}
      >
        <Form.Item label="用户手机号">
          <Input.Group compact>
            <Form.Item
              name="mobileAreaNo"
              rules={[
                {
                  required: true,
                  message: '请选择区号',
                },
              ]}
              style={{ marginBottom: 0 }}
            >
              <BaseSelect
                style={{ width: 80 }}
                allowClear={false}
                optionList={AreaCode}
                labelKey="name"
                valueKey="code"
                placeholder="区号"
                maxLength={20}
              />
            </Form.Item>
            <Form.Item
              name="mobileNo"
              rules={[
                {
                  required: true,
                  message: '请输入手机号',
                },
              ]}
              style={{ marginBottom: 0 }}
            >
              <Input style={{ width: 250 }} placeholder="请输入手机号" maxLength={11} />
            </Form.Item>
          </Input.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
