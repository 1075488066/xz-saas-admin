import React, { useEffect, useState } from 'react';
import { useHistory, useLocation, Link } from 'umi';
import { Form, Input, Button, message, Select, Radio } from 'antd';
import { useRequest } from 'ahooks';
import UploadImage from '@/components/UploadImage';
import {
  addSysMainProductApp,
  updateSysMainProductApp,
  findSysMainProductAppById,
  findSysMainProductList,
  findSysMainProductAppTypeList,
  findSysSubProductList,
} from '@/services/applyList';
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
    state: { mainProductAppId },
  } = useLocation();

  const [mainHasValue, setMainHasValue] = useState(false);
  // 主产品列表
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });
  // 前置项列表
  const subProductList = useRequest((mainProductId) => findSysSubProductList(mainProductId), {
    manual: true,
  });

  // 应用分类
  const productTypeList = useRequest(findSysMainProductAppTypeList, {
    initialData: [],
    defaultParams: [{ productAppTypeCate: 1 }],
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
          mainProductAppIcon: res.data.mainProductAppIcon ? [res.data.mainProductAppIcon] : [],
        });
        subProductList.run(res.data.mainProductId);
      }
    },
  });
  // 提交
  const onFinish = (values: any) => {
    values.mainProductAppIcon = values.mainProductAppIcon?.[0];
    if (mainProductAppId) {
      editApp.run({
        ...values,
        mainProductAppId,
      });
    } else {
      addApp.run({ ...values });
    }
  };

  // 当所属产品选项改变时
  const onMainChange = (value: number) => {
    form.setFieldsValue({ subProductIds: [] });
    subProductList.run(value);
    setMainHasValue(!!value);
  };
  // 如果有id 获取数据
  useEffect(() => {
    if (mainProductAppId) {
      getApp.run({ mainProductAppId });
      setMainHasValue(true);
    }
  }, []);

  return (
    <div className="sub-product-detail-page">
      <Form {...layout} form={form} onFinish={onFinish}>
        <Form.Item
          label="应用名称"
          name="mainProductAppName"
          rules={[
            {
              required: true,
              message: '请输入应用名称',
            },
          ]}
        >
          <Input placeholder="请输入应用名称" maxLength={20} />
        </Form.Item>
        <Form.Item
          label="识别码"
          name="mainProductAppWord"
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
          label="应用图标"
          name="mainProductAppIcon"
          rules={[
            {
              required: true,
              message: '请上传应用图标',
            },
          ]}
        >
          <UploadImage maxLength={1} />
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
          <Select placeholder={'请选择所属产品'} allowClear onChange={onMainChange}>
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="前置项"
          name="subProductIds"
          rules={[
            {
              required: true,
              message: '请选择',
            },
          ]}
        >
          <Select placeholder={'请选择'} allowClear mode="multiple" disabled={!mainHasValue}>
            {renderOptions(subProductList.data || [], 'subProductId', 'subProductName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="应用分类"
          name="productAppTypeId"
          rules={[{ required: true, message: '请选择应用分类' }]}
        >
          <Select placeholder="请选择应用分类">
            {renderOptions(productTypeList.data, 'productAppTypeId', 'productAppTypeName')}
          </Select>
        </Form.Item>
        <Form.Item
          label="应用描述"
          name="mainProductAppIntro"
          rules={[
            {
              required: true,
              message: '请输入应用描述',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入应用描述" maxLength={120} />
        </Form.Item>
        <Form.Item
          label="应用路径"
          name="mainProductAppPath"
          rules={[
            {
              required: true,
              message: '请输入应用路径',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入应用路径" maxLength={255} />
        </Form.Item>
        <Form.Item
          label="应用状态"
          name="mainProductAppStatus"
          rules={[{ required: true, message: '请选择应用状态' }]}
        >
          <Radio.Group>
            <Radio value={0}>暂不开放</Radio>
            <Radio value={1}>立即上线</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item {...tailLayout}>
          <Button>
            <Link to="/apply/list">取消</Link>
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addApp.loading || editApp.loading}
          >
            {mainProductAppId ? '修改' : '创建'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ApplyDetail;
