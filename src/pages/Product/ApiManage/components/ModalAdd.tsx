import React, { useEffect, useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { Form, Input, message, Select, Modal, Radio } from 'antd';
import { useRequest } from 'ahooks';
import { get, post } from '@/utils/request';
import { addApi, editApi } from '@/services/apiManage';

const layout = {
  labelCol: {
    span: 6,
  },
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

const FormContent: any = forwardRef(
  ({ authApiId, form }: { authApiId: number | undefined; form: any }, ref) => {
    const [products, setProducts] = useState([]);
    // 通过id获取信息
    const getInfoById = async () => {
      const api = '/saasoperation/sysAuthApi/findSysAuthApiById';
      const { data } = await get(api, { authApiId });
      form.setFieldsValue(data);
    };
    // 查询所属产品
    const getProducts = async () => {
      const api = '/saasoperation/sysMainProduct/findSysMainProductList';
      const { data } = await get(api, { authApiId });
      setProducts(data);
    };

    // 如果有id 获取数据
    useEffect(() => {
      getProducts();
      if (authApiId) {
        getInfoById();
      } else {
        form.resetFields();
      }
    }, [authApiId]);

    return (
      <div>
        <Form {...layout} form={form} initialValues={{ authApiType: 0 }}>
          <Form.Item
            label="接口名称"
            name="authApiName"
            rules={[{ required: true, message: '请输入接口名称' }]}
          >
            <Input placeholder="请输入接口名称" style={{ width: 240 }} maxLength={40} />
          </Form.Item>
          <Form.Item
            label="接口类型"
            name="authApiType"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Radio.Group>
              <Radio value={0}>内部鉴权</Radio>
              <Radio value={1}>开放API</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="接口路径"
            name="authApiPath"
            rules={[{ required: true, message: '请输入接口路径' }]}
          >
            <Input placeholder="请输入接口路径" style={{ width: 240 }} maxLength={200} />
          </Form.Item>
          <Form.Item
            label="所属产品"
            name="mainProductId"
            rules={[{ required: true, message: '请选择所属产品' }]}
          >
            <Select placeholder="全部" allowClear style={{ width: 240 }}>
              {renderOptions(products, 'mainProductId', 'mainProductName')}
            </Select>
          </Form.Item>
          <Form.Item
            label="接口备注"
            name="remark"
            rules={[{ required: true, message: '请输入接口备注' }]}
          >
            <Input.TextArea placeholder="请输入接口备注" style={{ width: 240 }} maxLength={255} />
          </Form.Item>
        </Form>
      </div>
    );
  },
);

const ModalAdd = (
  { authApiId, search }: { authApiId: number | undefined; search: any },
  ref: any,
) => {
  const [form] = Form.useForm();
  const formContent: any = useRef();
  const [visible, setVisible] = useState(false);
  // 添加
  const add: any = useRequest(addApi, {
    manual: true,
    onSuccess: () => {
      message.success('新增成功!');
      setVisible(false);
      search.submit();
    },
  });
  // 编辑
  const edit: any = useRequest(editApi, {
    manual: true,
    onSuccess: () => {
      message.success('编辑成功!');
      setVisible(false);
      search.submit();
    },
  });
  const handleOk = () => {
    form.validateFields().then((values: any) => {
      if (authApiId) {
        values.authApiId = authApiId;
        edit.run(values);
      } else {
        add.run(values);
      }
    });
  };
  useImperativeHandle(ref, () => ({
    open: () => setVisible(true),
    close: () => setVisible(false),
  }));

  return (
    <Modal
      title={authApiId ? '编辑API' : '添加API'}
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      destroyOnClose
    >
      <FormContent ref={formContent} authApiId={authApiId} form={form} />
    </Modal>
  );
};

export default forwardRef(ModalAdd);
