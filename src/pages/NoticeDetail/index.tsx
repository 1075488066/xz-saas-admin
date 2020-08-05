import React, { useRef } from 'react';
import { Form, Input, Select, Switch, Button } from 'antd';
import { Editor } from '@tinymce/tinymce-react';

const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 12,
  },
};

const tailLayout = {
  wrapperCol: { offset: 3 },
};

const NoticeDetail: React.FC = () => {
  const editor = useRef<any>();

  const handleEditorChange = (e) => {
    console.log(e.target.getContent());
  };

  const test = () => {
    editor.current.editor.setContent('<p>test</p>');
  };

  return (
    <Form {...layout}>
      <Form.Item label="产品线" name="cpx" rules={[{ required: true, message: '请选择产品线' }]}>
        <Select style={{ width: 200 }}>
          <Select.Option value={1}>智慧零售saas</Select.Option>
          <Select.Option value={2}>内部运营平台</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        label="公告标题"
        name="ggbt"
        rules={[{ required: true, message: '请输入公告标题' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="公告类型"
        name="gglx"
        rules={[{ required: true, message: '请选择公告类型' }]}
      >
        <Select
          // onChange={() => search.submit()}
          allowClear
          style={{ width: 200 }}
          placeholder="全部"
        >
          <Select.Option value={1}>系统公告</Select.Option>
          <Select.Option value={2}>产品动态</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="是否显示" name="sfxs">
        <Switch />
      </Form.Item>
      <Form.Item label="公告详情">
        <Editor
          ref={editor}
          initialValue="<p>Initial content</p>"
          init={{
            height: 500,
            menubar: false,
            plugins: [
              'advlist autolink lists link image',
              'charmap print preview anchor help',
              'searchreplace visualblocks code',
              'insertdatetime media table paste wordcount',
            ],
            toolbar:
              'undo redo | formatselect | bold italic | alignleft aligncenter alignright | bullist numlist outdent indent | help',
          }}
          onChange={handleEditorChange}
        />
      </Form.Item>

      <Form.Item {...tailLayout}>
        <Button onClick={test}>测试</Button>
      </Form.Item>
    </Form>
  );
};

export default NoticeDetail;
