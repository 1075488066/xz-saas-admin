import React, { useEffect } from 'react';
import { useHistory, useLocation, Link } from 'umi';
import { Form, Input, Button, message, Radio } from 'antd';
import { useRequest } from 'ahooks';
import {
  addSysMainProductAppType,
  updateSysMainProductAppType,
  findSysMainProductAppTypeById,
} from '@/services/classifyList';
import './index.less';
const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 5,
  },
};

const tailLayout = {
  wrapperCol: { offset: 3 },
};

const ClassifyDetail: React.FC = ({}) => {
  const [form] = Form.useForm();
  const history = useHistory();
  const {
    state: { productAppTypeId },
  } = useLocation();
  // 添加
  const addClass = useRequest(addSysMainProductAppType, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      history.goBack();
    },
  });
  // 修改
  const editClass = useRequest(updateSysMainProductAppType, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      history.goBack();
    },
  });
  // byId 获取系统信息
  const getClass = useRequest(findSysMainProductAppTypeById, {
    manual: true,
    onSuccess: (res) => {
      if (res.data) {
        form.setFieldsValue({
          ...res.data,
        });
      }
    },
  });
  // 提交
  const onFinish = (values: any) => {
    if (productAppTypeId) {
      editClass.run({
        ...values,
        productAppTypeId,
      });
    } else {
      addClass.run(values);
    }
  };
  // 如果有id 获取数据
  useEffect(() => {
    if (productAppTypeId) {
      getClass.run({ productAppTypeId: productAppTypeId });
    }
  }, []);

  return (
    <div className="sub-product-detail-page">
      <Form {...layout} form={form} onFinish={onFinish}>
        <Form.Item
          label="分类名称"
          name="productAppTypeName"
          rules={[
            {
              required: true,
              message: '请输入分类名称',
            },
          ]}
        >
          <Input placeholder="请输入分类名称" maxLength={10} />
        </Form.Item>
        <Form.Item
          label="分类描述"
          name="productAppTypeIntro"
          rules={[
            {
              required: true,
              message: '请输入分类描述',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入分类描述" maxLength={255} />
        </Form.Item>
        <Form.Item
          label="分类类型"
          name="productAppTypeCate"
          rules={[{ required: true, message: '请选择分类类型' }]}
        >
          <Radio.Group>
            <Radio value={0}>产品分类</Radio>
            <Radio value={1}>营销玩法</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item {...tailLayout}>
          <Button>
            <Link to="/classify/list">取消</Link>
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addClass.loading || editClass.loading}
          >
            {productAppTypeId ? '修改' : '创建'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ClassifyDetail;
