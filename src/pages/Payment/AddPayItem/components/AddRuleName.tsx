import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { Modal, Form, Radio } from 'antd';

const formItemLayout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 17,
  },
};

const ModalAddRules = ({ addSpecApi }: { addSpecApi: any }, ref: any) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  useImperativeHandle(ref, () => ({
    open: () => {
      setVisible(true);
    },
    close: () => setVisible(false),
  }));

  const handleOk = () => {
    const { paidItemAttrType } = form.getFieldsValue(['paidItemAttrType']);
    setVisible(false);
    addSpecApi(paidItemAttrType);
  };

  return (
    <Modal
      title={'添加规格类型'}
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      maskClosable={false}
    >
      <Form
        {...formItemLayout}
        form={form}
        initialValues={{
          paidItemAttrType: 0,
        }}
      >
        <Form.Item label="规格类型" name="paidItemAttrType">
          <Radio.Group>
            <Radio value={0}>多选</Radio>
            <Radio value={1}>自定义</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default forwardRef(ModalAddRules);
