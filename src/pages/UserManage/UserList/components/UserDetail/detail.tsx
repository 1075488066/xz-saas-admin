import React, { useImperativeHandle } from 'react';
import { Form, Select, Input } from 'antd';
import countryCodeList from '@/utils/countryCodeList';

const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={d[id]}>
        {d[name]}
      </Select.Option>
    );
  });
};
const Detail = (props: any, ref: any) => {
  const [form] = Form.useForm();
  const onFinish = () => {};
  useImperativeHandle(ref, () => {
    return {
      form: form,
    };
  });
  return (
    <div>
      <Form
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 16 }}
        form={form}
        initialValues={{ password: '123456' }}
        onFinish={onFinish}
      >
        <Form.Item label="用户手机号">
          <Input.Group compact>
            <Form.Item noStyle name="code" rules={[{ required: true, message: '请选择区号' }]}>
              <Select style={{ width: 100 }} placeholder="区号" allowClear>
                {renderOptions(countryCodeList, 'code', 'name')}
              </Select>
            </Form.Item>
            <Form.Item
              noStyle
              name="phone"
              rules={[
                { required: true, message: '请输入手机号' },
                {
                  pattern: /^1[3|4|5|7|8]\d{9}$/,
                  message: '请填写正确手机号码',
                },
              ]}
            >
              <Input style={{ width: 240 }} maxLength={11} placeholder={'请输入手机号'} />
            </Form.Item>
          </Input.Group>
        </Form.Item>
        <Form.Item
          label="初始密码"
          name="password"
          rules={[{ required: false, message: '初始密码不能为空' }]}
        >
          <Input placeholder="请输入初始密码" />
        </Form.Item>
      </Form>
    </div>
  );
};

export default React.forwardRef(Detail);
