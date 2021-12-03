import React, { useEffect } from 'react';
import { useHistory, useLocation, Link } from 'umi';
import { Form, Input, Button, message, Select, Radio } from 'antd';
import { useRequest } from 'ahooks';
import UploadTool from '@/components/UploadImage';
import {
  addSysSubProduct,
  updateSysSubProduct,
  findSysSubProductById,
  findSysMainProductList,
  findSysSubProductList,
} from '@/services/subProductList';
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
const SubProductDetail: React.FC = ({}) => {
  const [form] = Form.useForm();
  const history = useHistory();
  const {
    state: { subProductId },
  } = useLocation();
  // 产品分类
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });
  // 子产品
  const subProductList = useRequest(findSysSubProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });
  // 添加
  const addSubProduct = useRequest(addSysSubProduct, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      history.goBack();
    },
  });
  // 修改
  const editSubProduct = useRequest(updateSysSubProduct, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      history.goBack();
    },
  });
  // byId 获取系统信息
  const getSubProduct = useRequest(findSysSubProductById, {
    manual: true,
    onSuccess: (res) => {
      if (res.data) {
        form.setFieldsValue({
          ...res.data,
          subProductDependent: res.data.subProductDependent || -99,
          subProductIcon: res.data.subProductIcon ? [res.data.subProductIcon] : [],
        });
      }
    },
  });
  // 提交
  const onFinish = (values: any) => {
    values.subProductIcon = values.subProductIcon?.[0];
    values.subProductDependent =
      values.subProductDependent === -99 ? null : values.subProductDependent;
    if (subProductId) {
      editSubProduct.run({
        ...values,
        subProductId,
      });
    } else {
      addSubProduct.run(values);
    }
  };
  // 如果有id 获取数据
  useEffect(() => {
    if (subProductId) {
      getSubProduct.run({ subProductId });
    }
  }, []);

  return (
    <div className="sub-product-detail-page">
      <Form
        {...layout}
        form={form}
        onFinish={onFinish}
        initialValues={{ subProductDependent: -99 }}
      >
        <Form.Item
          label="子产品名称"
          name="subProductName"
          rules={[
            {
              required: true,
              message: '请输入子产品名称',
            },
          ]}
        >
          <Input placeholder="请输入子产品名称" maxLength={40} />
        </Form.Item>
        <Form.Item
          label="识别码"
          name="subProductWord"
          rules={[
            {
              required: true,
              message: '请输入识别码',
            },
          ]}
        >
          <Input placeholder="请输入识别码" maxLength={40} />
        </Form.Item>
        <Form.Item
          label="简称"
          name="subProductAbbr"
          rules={[
            {
              required: true,
              message: '请输入子产品简称',
            },
          ]}
        >
          <Input placeholder="请输入子产品简称" maxLength={6} />
        </Form.Item>
        <Form.Item
          label="子产品图标"
          name="subProductIcon"
          rules={[
            {
              required: true,
              message: '请上传子产品图标',
            },
          ]}
        >
          <UploadTool maxLength={1} />
        </Form.Item>
        <Form.Item
          label="所属产品"
          name="mainProductId"
          rules={[
            {
              required: true,
              message: '请选择所属产品',
            },
          ]}
        >
          <Select placeholder={'请选择所属产品'} allowClear>
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="前置模块"
          name="subProductDependent"
          rules={[
            {
              required: true,
              message: '请选择前置模块',
            },
          ]}
        >
          <Select placeholder={'请选择前置模块'} allowClear>
            <Select.Option value={-99} key={-99}>
              无
            </Select.Option>
            {renderOptions(subProductList.data, 'subProductId', 'subProductName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="选配设置"
          name="subProductOption"
          rules={[{ required: true, message: '请选择配置' }]}
        >
          <Radio.Group>
            <Radio value={0}>可选</Radio>
            <Radio value={1}>必选</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item
          label="子产品描述"
          name="subProductIntro"
          rules={[
            {
              required: true,
              message: '请输入子产品描述',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入子产品描述" maxLength={255} />
        </Form.Item>
        <Form.Item {...tailLayout}>
          <Button>
            <Link to="/subProduct/list">取消</Link>
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addSubProduct.loading || editSubProduct.loading}
          >
            {subProductId ? '修改' : '创建'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default SubProductDetail;
