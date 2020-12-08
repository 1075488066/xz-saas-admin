import React, { useEffect, useImperativeHandle } from 'react';
import { Form, Select, Input, Radio } from 'antd';
import { useRequest } from 'ahooks';
import { findSysMainProductList, TableListItem } from '@/services/pageList';
const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 16 },
};
const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={d[id]}>
        {d[name]}
      </Select.Option>
    );
  });
};
const Detail = ({ editInfo }: { editInfo: TableListItem }, ref: any) => {
  const [form] = Form.useForm();
  const onFinish = () => {};
  useEffect(() => {
    if (editInfo) {
      form.setFieldsValue({
        pageName: editInfo.pageName,
        pagePath: editInfo.pagePath,
        mainProductId: editInfo.mainProductId,
        inWhiteList: editInfo.inWhiteList,
      });
    }
  }, []);
  useImperativeHandle(ref, () => {
    return {
      form: form,
    };
  });
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  return (
    <div className="detail-wrap">
      <Form
        {...layout}
        form={form}
        onFinish={onFinish}
        className="main-form-wrap"
        initialValues={{ inWhiteList: 0 }}
      >
        <Form.Item label="页面名称" name="pageName">
          <Input placeholder="请输入页面名称" style={{ width: 240 }} maxLength={20} />
        </Form.Item>
        <Form.Item label="页面路径" name="pagePath">
          <Input placeholder="请输入页面名称" style={{ width: 240 }} maxLength={255} />
        </Form.Item>
        <Form.Item label="所属产品" name="mainProductId">
          <Select placeholder="请选择所属产品" style={{ width: 240 }}>
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>
        <Form.Item label="是否白名单" name="inWhiteList">
          <Radio.Group>
            <Radio value={1}>是</Radio>
            <Radio value={0}>否</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </div>
  );
};

export default React.forwardRef(Detail);
