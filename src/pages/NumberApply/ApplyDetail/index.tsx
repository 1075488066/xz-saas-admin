import React, { useEffect } from 'react';
import { useHistory, useLocation, Link } from 'umi';
import { Form, Input, Button, message, Select, Radio } from 'antd';
import { useRequest } from 'ahooks';
import UploadTool from '@/components/UploadImage';
import {
  addSysMainProductApp,
  updateSysMainProductApp,
  findSysMainProductAppById,
  findSysMainProductList,
  findSysSubProductList,
} from '@/services/numberApplyList';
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

interface SelectParams {
  list: any[];
  id: string;
  name: string;
}

const renderOptions = (list: any, id = 'id', name = 'name'): SelectParams => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};
const ApplyDetail: React.FC = ({}) => {
  const [form] = Form.useForm();
  const history = useHistory();
  const {
    state: { multiProductId },
  } = useLocation();

  // 子产品列表
  const subProductList = useRequest(findSysSubProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  // 主产品列表
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  // 添加
  const addApp = useRequest(addSysMainProductApp, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      history.goBack();
    },
  });
  // 修改
  const editApp = useRequest(updateSysMainProductApp, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      history.goBack();
    },
  });
  // byId 获取系统信息
  const getApp = useRequest(findSysMainProductAppById, {
    manual: true,
    onSuccess: (res) => {
      if (res.data) {
        form.setFieldsValue({
          ...res.data,
          multiProductIcon: res.data.multiProductIcon ? [res.data.multiProductIcon] : [],
        });
      }
    },
  });
  // 提交
  const onFinish = (values: any) => {
    values.multiProductIcon = values.multiProductIcon?.[0];
    if (multiProductId) {
      editApp.run({
        ...values,
        multiProductId,
      });
    } else {
      addApp.run(values);
    }
  };
  // 如果有id 获取数据
  useEffect(() => {
    if (multiProductId) {
      getApp.run({ multiProductId });
    }
  }, []);

  return (
    <div className="sub-product-detail-page">
      <Form {...layout} form={form} onFinish={onFinish}>
        <Form.Item
          label="数字应用名称"
          name="multiProductName"
          rules={[
            {
              required: true,
              message: '请输入数字应用名称',
            },
          ]}
        >
          <Input placeholder="请输入数字应用名称" maxLength={20} />
        </Form.Item>
        <Form.Item
          label="识别码"
          name="multiProductWord"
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
          label="数字应用图标"
          name="multiProductIcon"
          rules={[
            {
              required: true,
              message: '请上传数字应用图标',
            },
          ]}
        >
          <UploadTool maxLength={1} />
        </Form.Item>

        <Form.Item
          label="所属主产品"
          name="mainProductId"
          rules={[
            {
              required: true,
              message: '请选择所属主产品',
            },
          ]}
        >
          <Select placeholder={'请选择所属主产品'} allowClear>
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>

        <Form.Item
          label="前置模块"
          name="subProductId"
          rules={[
            {
              required: true,
              message: '请选择前置模块',
            },
          ]}
        >
          <Select placeholder={'请选择前置模块'} allowClear>
            {renderOptions(subProductList.data, 'subProductId', 'subProductName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="数字应用类型"
          name="multiProductStoreType"
          rules={[{ required: true, message: '请选择数字应用类型' }]}
        >
          <Radio.Group>
            <Radio value={0}>网店</Radio>
            <Radio value={1}>门店</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item label="数字应用描述" name="multiProductIntro">
          <Input.TextArea placeholder="请输入数字应用描述" maxLength={255} />
        </Form.Item>

        <Form.Item {...tailLayout}>
          <Button>
            <Link to="/numberApply/list">取消</Link>
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addApp.loading || editApp.loading}
          >
            {multiProductId ? '修改' : '创建'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ApplyDetail;
