import React, { forwardRef, useCallback, useContext, useImperativeHandle, useState } from 'react';
import { Modal, Form, Input, message, Radio } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import BaseSelect from '@/components/BaseSelect';
import type { SaasoperationLabelCalculateTypeListRes } from '../../service';
import {
  saasoperationLabelCalculateSaveOrUpdate,
  saasoperationLabelCalculateDetail,
} from '../../service';
import { transliterate as tr, slugify } from 'transliteration';
import Context from './Context';

const formItemLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 19,
  },
};

export interface DetailModalRefProps {
  open: (record?, type?) => void;
  close: () => void;
}

interface IProps {
  onChange?: () => void;
  record;
}

const DetailModal: React.ForwardRefRenderFunction<DetailModalRefProps, IProps> = (
  { onChange },
  ref,
) => {
  const [form] = Form.useForm();
  const [record, setRecord] = useState<
    | SaasoperationLabelCalculateTypeListRes & {
        labelCalculateId: string | number | null;
      }
  >({
    labelCalculateId: null,
    labelCalculateTypeId: null,
    labelCalculateTypeName: null,
  });
  const { typelist } = useContext(Context);
  const { visible, handleOpen, handleClose } = useModalState({
    afterOpen(record = {}) {
      setRecord(record);
      if (record.labelCalculateId) {
        detailRun({
          calculateId: record.labelCalculateId,
        });
      }
    },
    beforeClose: () => {
      form.resetFields();
    },
  });

  const { run: addRun } = useRequest(
    (params) => {
      return saasoperationLabelCalculateSaveOrUpdate(params);
    },
    {
      manual: true,
      throwOnError: true,
      initialData: [],
      onSuccess: () => {
        message.success('操作成功');
      },
    },
  );

  const { run: detailRun } = useRequest(
    (params) => {
      return saasoperationLabelCalculateDetail(params);
    },
    {
      manual: true,
      throwOnError: true,
      onSuccess: (data) => {
        form.setFieldsValue({
          ...data,
        });
      },
    },
  );

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    await addRun({
      ...values,
      labelCalculateId: record.labelCalculateId,
    });
    onChange?.();
    handleClose();
  }, [addRun, form, handleClose, onChange, record.labelCalculateId]);

  /** 对外提供功能 */
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
  }));
  const isEdit = Boolean(record.labelCalculateId);
  return (
    <Modal
      width={500}
      visible={visible}
      onCancel={handleClose}
      onOk={handleOk}
      title={!isEdit ? '新增标签计算项' : '编辑标签计算项'}
      maskClosable={false}
    >
      <Form
        form={form}
        {...formItemLayout}
        initialValues={{
          realTime: 1,
          labelCalculateName: null,
          labelCalculateTypeId: null,
          desc: null,
        }}
      >
        <Form.Item
          required
          label="计算项名称"
          name="labelCalculateName"
          rules={[
            { required: true, message: '计算项名称不能为空' },
            { min: 1, max: 20, message: '名字大小不能超过20个字' },
          ]}
        >
          <Input
            disabled={isEdit}
            placeholder="请输入计算项名称"
            onChange={({ target: { value } }) => {
              const result = slugify(value, {
                uppercase: true,
                separator: '_',
              });
              form.setFieldsValue({
                labelCalculateCode: result,
              });
            }}
          />
        </Form.Item>
        <Form.Item
          required
          label="识别码"
          name="labelCalculateCode"
          rules={[{ required: true, message: '识别码不能为空' }]}
        >
          <Input disabled={true} placeholder="请输入识别码" />
        </Form.Item>
        <Form.Item
          required
          name="labelCalculateTypeId"
          label="分类"
          rules={[{ required: true, message: '分类不能为空' }]}
        >
          <BaseSelect
            allowClear
            optionList={typelist}
            // service={saasoperationLabelCalculateTypeList}
            valueKey="labelCalculateTypeId"
            placeholder="请选择分类"
            labelKey="labelCalculateTypeName"
          />
        </Form.Item>
        <Form.Item name="realTime" label="实时性">
          <Radio.Group>
            <Radio value={1}>实时</Radio>
            <Radio value={0}>非实时</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item
          label="描述"
          name="desc"
          rules={[
            {
              required: false,
              message: '描述不能为空',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入描述" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
