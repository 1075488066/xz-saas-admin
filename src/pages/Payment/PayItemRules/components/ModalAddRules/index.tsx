import React, { useState, useImperativeHandle, forwardRef, useRef, useEffect } from 'react';
import { Modal, Form, Input, Radio, Row, Tag, message, Button, InputNumber } from 'antd';
import { post, get } from '@/utils/request';
import './index.less';

interface Tag {
  attrValue: string;
  paidItemAttrTimeUnit?: number;
  paidItemAttrTimeValue?: number;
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

const Content: any = forwardRef(({ id, search }: { id: number | undefined; search: any }, ref) => {
  const [form] = Form.useForm();
  const [tags, setTags] = useState<Tag[]>([]);
  const [data, setData] = useState<any>({});
  const [radioValue, setRadioValue] = useState(0);

  // 修改或者新增api
  const onFinish = async (values: any) => {
    values.sysPaidItemAttrValues = tags;
    if (id) {
      values.paidItemAttrId = data.paidItemAttrId;
      values.paidItemAttrLevel = data.paidItemAttrLevel;
      // 编辑
      await post('/saasoperation/sysPaidItemAttr/updateSysPaidItemAttr', values);
      message.success('编辑成功');
      search.submit();
    } else {
      // 新增
      await post('/saasoperation/sysPaidItemAttr/addSysPaidItemAttr', values);
      message.success('添加成功');
      search.submit();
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

  // 类型为时间时候加标签
  const addTagsType2 = () => {
    const type = form.getFieldValue('paidItemAttrTimeUnit');
    const typeStr = ['日', '月', '年'][type];
    const time = form.getFieldValue('paidItemAttrTimeValue');
    if (time == undefined) {
      message.error('请输入规格值');
      return;
    }
    const tagsTemp = [...tags];
    const flag = tagsTemp.find((item: Tag) => item.attrValue == time + typeStr);
    if (flag) {
      message.error('规格已存在');
      form.setFieldsValue({ paidItemAttrTimeValue: null });
      return;
    }
    tagsTemp.push({
      attrValue: time + typeStr,
      paidItemAttrTimeUnit: type,
      paidItemAttrTimeValue: time,
    });
    setTags(tagsTemp);
    form.setFieldsValue({ paidItemAttrTimeValue: null });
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

  const getInit = async () => {
    const api = '/saasoperation/sysPaidItemAttr/findSysPaidItemAttrById';
    const { data } = await get(api, { paidItemAttrId: id });
    form.setFieldsValue(data);
    setTags(data.sysPaidItemAttrValues);
    setData(data);
    setRadioValue(data.paidItemAttrType);
  };

  useEffect(() => {
    if (id) {
      getInit();
    } else {
      form.resetFields();
      setTags([]);
    }
  }, [form]);
  useImperativeHandle(ref, () => ({
    form,
    onFinish,
  }));
  return (
    <Form
      {...formItemLayout}
      form={form}
      initialValues={{
        paidItemAttrType: 0,
        paidItemAttrTimeUnit: 0,
      }}
    >
      <Form.Item
        label="规格名称"
        name="paidItemAttrName"
        rules={[
          {
            required: true,
            message: '请输入属性名称',
          },
        ]}
      >
        <Input placeholder="请输入" style={{ width: 250 }} disabled={Boolean(id)} maxLength={20} />
      </Form.Item>

      <Form.Item
        label="规格类型"
        name="paidItemAttrType"
        rules={[
          {
            required: true,
            message: '请选择规格类型',
          },
        ]}
      >
        <Radio.Group onChange={onRadioChange} disabled={Boolean(id)}>
          <Radio value={0}>多选</Radio>
          <Radio value={1}>自定义</Radio>
          {id ? <Radio value={2}>时间</Radio> : null}
        </Radio.Group>
      </Form.Item>

      <Form.Item label="排序" name="orderBy">
        <InputNumber placeholder="请输入" style={{ width: 250 }} maxLength={11} precision={0} />
      </Form.Item>
      {radioValue === 0 && (
        <div>
          <Form.Item label="规格值" style={{ marginBottom: 0 }}>
            <Row>
              <Form.Item name="ruleInput">
                <Input
                  placeholder="请输入规格值"
                  style={{ width: 250 }}
                  onPressEnter={addTags}
                  maxLength={10}
                />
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
      {radioValue === 2 && (
        <>
          <Form.Item name="paidItemAttrTimeUnit" label="类型">
            <Radio.Group>
              <Radio value={0}>日</Radio>
              <Radio value={1}>月</Radio>
              <Radio value={2}>年</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="数量" style={{ marginBottom: 0 }}>
            <Row>
              <Form.Item name="paidItemAttrTimeValue">
                <InputNumber
                  placeholder="请选择数量"
                  style={{ width: 250 }}
                  onPressEnter={addTagsType2}
                />
              </Form.Item>
              <Form.Item>
                <Button onClick={addTagsType2} type="link">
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
        </>
      )}
    </Form>
  );
});

const ModalAddRules = ({ search }: { search: any }, ref: any) => {
  const [visible, setVisible] = useState(false);
  const [id, setId] = useState();
  const content = useRef();
  useImperativeHandle(ref, () => ({
    open: (id: number | undefined) => {
      setVisible(true);
      setId(id);
    },
    close: () => setVisible(false),
  }));

  const handleOk = () => {
    const { form, onFinish }: any = content.current;
    form.validateFields().then((res: FormValues) => {
      onFinish(res);
      setVisible(false);
    });
  };

  return (
    <Modal
      title={id ? '编辑规格' : '添加规格'}
      visible={visible}
      onOk={handleOk}
      getContainer={false}
      onCancel={() => setVisible(false)}
      maskClosable={false}
      destroyOnClose
    >
      <Content ref={content} id={id} search={search} />
    </Modal>
  );
};
export default forwardRef(ModalAddRules);
