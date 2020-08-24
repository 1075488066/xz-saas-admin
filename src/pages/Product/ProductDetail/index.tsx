import React, { useEffect } from 'react';
import { request, useHistory } from 'umi';
import { Form, Input, Upload, Button, message } from 'antd';
import { getPageQuery } from '@/utils/utils';

const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 19,
  },
};

const tailLayout = {
  wrapperCol: { offset: 3 },
};

const ProductDetail: React.FC = () => {
  const { sysStoresysNoticeId } = getPageQuery();
  const [form] = Form.useForm();
  const history = useHistory();

  const loadData = () => {
    request('/notice/queryNoticeInfoById', {
      method: 'POST',
      data: {
        sysStoresysNoticeId: Number(sysStoresysNoticeId),
        scene: 0,
      },
    }).then((res) => {
      if (res.data) {
        form.setFieldsValue({
          ...res.data,
        });
      }
    });
  };

  useEffect(() => {
    if (sysStoresysNoticeId) {
      loadData();
    }
  }, []);

  // 保存
  const onFinish = (values: {}) => {
    request(sysStoresysNoticeId ? '/notice/upNoticeInfo' : '/notice/addNoticeInfo', {
      method: 'POST',
      data: {
        ...values,
        sysStoresysNoticeId: Number(sysStoresysNoticeId),
      },
    }).then(() => {
      message.success('保存成功');
      history.goBack();
    });
  };

  const uploadButton = (
    <div>
      <div className="ant-upload-text">上传图片</div>
    </div>
  );

  return (
    <Form
      {...layout}
      form={form}
      onFinish={onFinish}
      initialValues={{
        sysProductId: 1,
        storesysNoticeType: 1,
        storesysIsShow: 1,
      }}
    >
      <Form.Item
        label="产品名称"
        name="sysProductId"
        rules={[{ required: true, message: '请输入产品名称' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="产品图标"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请上传产品图标' }]}
      >
        <Upload
          name="avatar"
          listType="picture-card"
          className="avatar-uploader"
          showUploadList={false}
          action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
        >
          {uploadButton}
        </Upload>
      </Form.Item>
      <Form.Item
        label="标识词"
        name="storesysNoticeType"
        rules={[{ required: true, message: '请输入标识词' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="产品描述"
        name="storesysIsShow"
        rules={[{ required: true, message: '请输入产品描述' }]}
      >
        <Input.TextArea />
      </Form.Item>
      <Form.Item {...tailLayout}>
        <Button type="primary" htmlType="submit">
          保存
        </Button>
      </Form.Item>
    </Form>
  );
};

export default ProductDetail;
