import React, { useEffect, useState } from 'react';
import { Select, Input, Form, Radio, message, Upload, Row } from 'antd';
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';
import GoodsSpecs from './components/GoodsSpecs';
import SkuTable from './components/SkuTable';

const radioStyle = {
  display: 'block',
  height: '30px',
  lineHeight: '30px',
};
const layout = {
  labelCol: {
    span: 6,
  },
};

const AddPayItem = ({
  location: {
    state: { id },
  },
}) => {
  const [form] = Form.useForm();
  // 当前已创建的规格
  const [specList, setSpecList] = useState([]);
  // sku列表
  const [tableData, setTableData] = useState([]);
  // 当前已创建的规格名列表
  const [specNames, setSpecNames] = useState([]);
  useEffect(() => {
    console.log(id);
  });
  const onRadioChange = () => {};
  const onFinish = () => {};
  const handleGoodsSpecsChange = (list) => {
    setSpecList(list);
  };
  const handleSkuTableChange = (list, names) => {
    setTableData(list);
    setSpecNames(names);
  };
  return (
    <div>
      <Form {...layout} form={form} onFinish={onFinish} initialValues={{}}>
        <Form.Item
          name="aa"
          label="付费项类型"
          rules={[{ required: true, message: '请输入应用名称' }]}
        >
          <Radio.Group onChange={onRadioChange}>
            <Radio style={radioStyle} value={1}>
              Option A
            </Radio>
            <Radio style={radioStyle} value={2}>
              Option B
            </Radio>
            <Radio style={radioStyle} value={3}>
              Option C
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item
          label="关联子产品/应用"
          name="storesysNoticeTitle"
          rules={[{ required: true, message: '请选择' }]}
        >
          <Select style={{ width: 240 }} allowClear>
            <Select.Option value="智慧零售" key="智慧零售">
              智慧零售
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item
          label="付费项图标"
          name="storesysNoticeTitle"
          rules={[{ required: true, message: '请上传付费项图标' }]}
          valuePropName="fileList"
        >
          <Upload
            name="avatar"
            listType="picture-card"
            className="avatar-uploader"
            showUploadList={false}
            action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
          >
            <div>
              <PlusOutlined />
              <div>Upload</div>
            </div>
          </Upload>
        </Form.Item>
        <Form.Item
          label="前置项"
          name="storesysNoticeTitle"
          rules={[{ required: true, message: '请选择前置项' }]}
        >
          <Select style={{ width: 240 }} allowClear>
            <Select.Option value="无前置项" key="智慧零售">
              无前置项
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="所属产品">智慧零售</Form.Item>
        <Form.Item
          label="选购设置"
          name="dd"
          rules={[{ required: true, message: '请选择付费项规格' }]}
        >
          <Radio.Group>
            <Radio style={radioStyle} value={1}>
              必选项
            </Radio>
            <Radio style={radioStyle} value={2}>
              非可选项
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item
          label={<div>商品规格</div>}
          labelCol={{
            lg: 3,
            xs: 6,
          }}
          wrapperCol={{ lg: 21, xs: 18 }}
        >
          <Row style={{ width: '100%' }}>
            <GoodsSpecs onChange={handleGoodsSpecsChange} />
            <SkuTable specList={specList} onChange={handleSkuTableChange} />
          </Row>
        </Form.Item>
        <Form.Item
          label="付费项规格"
          name="storesysNoticeTitle"
          rules={[{ required: true, message: '请选择付费项规格' }]}
        >
          <Select style={{ width: 240 }} allowClear>
            <Select.Option value="无前置项" key="智慧零售">
              无前置项
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item
          label="付费项详情"
          name="storesysNoticeTitle"
          rules={[{ required: true, message: '请输入付费项详情' }]}
        >
          <Input.TextArea style={{ width: 440 }} />
        </Form.Item>
      </Form>
    </div>
  );
};
export default AddPayItem;
