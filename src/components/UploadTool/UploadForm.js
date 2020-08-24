import React, { useState } from 'react';
import { Modal, Form } from 'antd';
import UploadImage from './UploadImage';
import './index.less';
const formItemLayout = {
  labelCol: {
    lg: 5,
    xs: 24,
  },
  wrapperCol: {
    lg: 10,
    xs: 24,
  },
};
const UploadForm = ({ children, getData }) => {
  const [form] = Form.useForm();
  const [isShow, setIsShow] = useState(false);
  const calcelModal = () => {
    setIsShow(false);
  };
  const showModal = () => {
    setIsShow(true);
  };
  const okModal = () => {
    form.submit();
  };
  const onFinish = () => {
    calcelModal();
    form.resetFields();
    getData();
  };
  return (
    <div className="upload-form-component">
      <div className="upload-form-wrap" onClick={showModal}>
        {children}
      </div>
      <Modal
        title="上传图片"
        visible={isShow}
        onCancel={calcelModal}
        maskClosable={false}
        onOk={okModal}
        width={800}
      >
        <div className="upload-form">
          <Form {...formItemLayout} onFinish={onFinish} form={form}>
            <Form.Item label="本地图片" name="images" wrapperCol={{ span: 19 }}>
              <UploadImage></UploadImage>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  );
};

export default UploadForm;
