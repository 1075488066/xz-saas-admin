import React, { useEffect } from 'react';
import { useHistory, useLocation, Link } from 'umi';
import { Form, Input, Button, message, Select } from 'antd';
import { useRequest } from 'ahooks';
import UploadTool from '@/components/UploadTool';
import {
  addSysMainProduct,
  updateSysMainProduct,
  findSysMainProductById,
  findSysMainProductAppTypeList,
} from '@/services/productList';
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
const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};
const ProductDetail: React.FC = ({}) => {
  const [form] = Form.useForm();
  const history = useHistory();
  const {
    state: { mainProductId },
  } = useLocation();
  // 产品
  const productTypeList = useRequest(findSysMainProductAppTypeList, {
    initialData: [],
    defaultParams: [{ productAppTypeCate: 0 }],
    formatResult: (res) => res.data,
  });
  // 添加
  const addProduct = useRequest(addSysMainProduct, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      history.goBack();
    },
  });
  // 修改
  const editProduct = useRequest(updateSysMainProduct, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      history.goBack();
    },
  });
  // byId 获取系统信息
  const getProduct = useRequest(findSysMainProductById, {
    manual: true,
    onSuccess: (res) => {
      if (res.data) {
        form.setFieldsValue({
          ...res.data,
          mainProductIcon: [res.data.mainProductIcon],
        });
      }
    },
  });
  // 提交
  const onFinish = (values: any) => {
    values.mainProductIcon =
      values.mainProductIcon && values.mainProductIcon.length > 0
        ? values.mainProductIcon[0]
        : null;
    if (mainProductId) {
      editProduct.run({
        ...values,
        mainProductId,
      });
    } else {
      addProduct.run(values);
    }
  };
  // 如果有id 获取数据
  useEffect(() => {
    if (mainProductId) {
      getProduct.run({ mainProductId: mainProductId });
    }
  }, []);

  return (
    <div className="product-detail-page">
      <Form {...layout} form={form} onFinish={onFinish}>
        <Form.Item
          label="产品名称"
          name="mainProductName"
          rules={[{ required: true, message: '请输入产品名称' }]}
        >
          <Input placeholder="请输入产品名称" />
        </Form.Item>
        <Form.Item
          label="产品图标"
          name="mainProductIcon"
          rules={[{ required: true, message: '请上传产品图标' }]}
        >
          <UploadTool />
        </Form.Item>
        <Form.Item
          label="标识词"
          name="mainProductWord"
          rules={[{ required: true, message: '请输入标识词' }]}
        >
          <Input placeholder="请输入标识词" />
        </Form.Item>
        <Form.Item
          label="产品分类"
          name="productAppTypeId"
          rules={[{ required: true, message: '请选择产品分类' }]}
        >
          <Select placeholder="请选择产品分类">
            {renderOptions(productTypeList.data, 'productAppTypeId', 'productAppTypeName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="产品描述"
          name="mainProductIntro"
          rules={[{ required: true, message: '请输入产品描述' }]}
        >
          <Input.TextArea placeholder="请输入产品描述" />
        </Form.Item>
        <Form.Item {...tailLayout}>
          <Button>
            <Link to="/product/list">取消</Link>
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addProduct.loading || editProduct.loading}
          >
            {mainProductId ? '修改' : '创建'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ProductDetail;
