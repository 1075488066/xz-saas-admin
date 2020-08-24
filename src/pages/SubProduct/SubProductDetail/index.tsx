import React, { useEffect } from 'react';
import { request, useHistory } from 'umi';
import { Form, Input, Upload, Button, message, Select, Radio } from 'antd';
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

  const uploadButton = (
    <div>
      <div className="ant-upload-text">上传图片</div>
    </div>
  );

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
        label="子产品名称"
        name="sysProductId"
        rules={[{ required: true, message: '请输入子产品名称' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="简称"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请输入简称' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="子产品图标"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请上传子产品图标' }]}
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
        label="所属产品"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请选择所属产品' }]}
      >
        <Select>
          <Select.Option value="智慧零售" key="智慧零售">
            智慧零售
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        label="前置模块"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请选择前置模块' }]}
      >
        <Select>
          <Select.Option value="智慧零售" key="智慧零售">
            智慧零售
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        label="选项设置"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请选择选项设置' }]}
      >
        <Radio.Group>
          <Radio.Button value="a">item 1</Radio.Button>
          <Radio.Button value="b">item 2</Radio.Button>
          <Radio.Button value="c">item 3</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        label="子产品描述"
        name="storesysIsShow"
        rules={[{ required: true, message: '请输入子产品描述' }]}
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
