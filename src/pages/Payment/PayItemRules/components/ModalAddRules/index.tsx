import React, { useState, useImperativeHandle, forwardRef, useRef, useEffect } from 'react';
import { Modal, Form, Input, Radio, Row, Tag, message, Button } from 'antd';
import { post } from '@/utils/request';
import './index.less';

interface Tag {
  attrValue: string;
}
interface FormValues {
  attrName: string;
  attrType: number;
  orderBy: number;
  ruleInput?: string | null;
}

const formItemLayout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 17,
  },
};

const Content: any = forwardRef(({ record, submit }: { record: any; submit: any }, ref) => {
  const [form] = Form.useForm();
  const [id, setId] = useState<string>();
  const [tags, setTags] = useState<Tag[]>([]);
  const [redioValue, setRadioValue] = useState(0);

  // 修改或者新增api
  const onFinish = async (values: any) => {
    values.attrValueList = tags;
    values.orderBy = Number(values.orderBy);
    values.sysAttrName = values.attrName;
    values.type = values.attrType;
    if (id) {
      // 编辑
      values.sysAttrId = id;
      await post('/sysBackendCategoryAttr/updateSysCategoryAttr', values);
      message.success('编辑成功');
      submit();
    } else {
      // 新增
      await post('/sysBackendCategoryAttr/insertSysCategoryAttr', values);
      message.success('添加成功');
      submit();
    }
  };

  // 加标签
  const addTags = (): void => {
    const ruleValue = form.getFieldValue('ruleInput');
    if (ruleValue == null) {
      message.error('请输入规格值');
      return;
    }
    const value = ruleValue.trim();
    if (value == '') {
      message.error('请输入正确的规格值');
      form.setFieldsValue({ ruleInput: null });
      return;
    }
    const tagsTemp = [...tags];
    const flag = tagsTemp.find((item: Tag) => item.attrValue == value);
    if (flag) {
      message.error('规格已存在');
      form.setFieldsValue({ ruleInput: null });
      return;
    }
    const item = { attrValue: value };
    tagsTemp.push(item);
    setTags(tagsTemp);
    form.setFieldsValue({ ruleInput: null });
  };

  // 减标签
  const handleCloseTag = (attrValue: string) => {
    const tagsFilter = tags.filter((item: Tag) => item.attrValue !== attrValue);
    setTags(tagsFilter);
  };

  const onRadioChange = (e: any) => {
    const { value } = e.target;
    setRadioValue(value);
  };

  useEffect(() => {
    if (record.cateAttrInnerId) {
      form.setFieldsValue(record);
      setTags(record.attrValue);
      setRadioValue(record.attrType);
      setId(record.cateAttrInnerId);
    } else {
      form.resetFields();
      setTags([]);
      setRadioValue(0);
      setId('');
    }
  }, [form, record]);
  useImperativeHandle(ref, () => ({
    form,
    onFinish,
  }));
  return (
    <Form
      {...formItemLayout}
      form={form}
      initialValues={{
        attrType: 0,
      }}
    >
      <Form.Item
        label="规格名称"
        name="attrName"
        rules={[
          {
            required: true,
            message: '请输入属性名称',
          },
        ]}
      >
        <Input placeholder="请输入" style={{ width: 250 }} disabled={Boolean(id)} />
      </Form.Item>

      <Form.Item
        label="规格类型"
        name="attrType"
        rules={[
          {
            required: true,
            message: '请选择规格类型',
          },
        ]}
      >
        <Radio.Group onChange={onRadioChange} disabled={record.cateAttrInnerId}>
          <Radio value={0}>多选</Radio>
          <Radio value={1}>自定义</Radio>
        </Radio.Group>
      </Form.Item>

      <Form.Item label="排序" name="orderBy">
        <Input placeholder="请输入" style={{ width: 250 }} type="number" />
      </Form.Item>
      {redioValue === 0 && (
        <div>
          <Form.Item label="规格值" style={{ marginBottom: 0 }}>
            <Row>
              <Form.Item name="ruleInput">
                <Input placeholder="请输入规格值" style={{ width: 250 }} onPressEnter={addTags} />
              </Form.Item>
              <Form.Item>
                <Button onClick={addTags} type="link">
                  新增
                </Button>
              </Form.Item>
            </Row>
          </Form.Item>

          <Form.Item label=" " colon={false}>
            <div style={{ color: '#8F939A' }}>保存后生效</div>
            <div className="tag-wrap">
              {tags.map((item: Tag) => (
                <div
                  className="tag"
                  key={item.attrValue}
                  onClick={() => handleCloseTag(item.attrValue)}
                >
                  <span>{item.attrValue}</span>
                </div>
              ))}
            </div>
          </Form.Item>
        </div>
      )}
    </Form>
  );
});

const ModalAddRules: any = ({ submit }: { submit: any }, ref: any) => {
  const [visible, setVisible] = useState(false);
  const [record, setRecord] = useState({});
  const content = useRef();
  useImperativeHandle(ref, () => ({
    open: (record: object) => {
      setVisible(true);
      setRecord(record);
    },
    close: () => setVisible(false),
  }));

  const handleOk = () => {
    const { form, onFinish }: any = content.current;
    form.validateFields().then((res: FormValues) => {
      console.log(res);
      onFinish(res);
      setVisible(false);
    });
  };

  const handleCancel = () => {
    setVisible(false);
  };

  return (
    <Modal
      title={true ? '添加规格' : '编辑规格'}
      visible={visible}
      onOk={handleOk}
      getContainer={false}
      onCancel={handleCancel}
      maskClosable={false}
    >
      <Content ref={content} record={record} submit={submit} />
    </Modal>
  );
};
export default forwardRef(ModalAddRules);
