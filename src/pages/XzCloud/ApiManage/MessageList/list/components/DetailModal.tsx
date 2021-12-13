import React, { forwardRef, useCallback, useContext, useImperativeHandle, useState } from 'react';
import { Modal, Form, Input, message, TreeSelect } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import Context from './Context';
import {
  saasoperationOpenMessageAddMessageTemplate,
  saasoperationOpenMessageUpdateMessageTemplate,
  saasoperationOpenMessageFindMessageTemplate,
} from '../../service';
import { trans } from '@/utils/tree';

const formItemLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 19,
  },
};

export interface DetailModalRefProps {
  open: (record?) => void;
  close: () => void;
}

interface IProps {
  onChange?: () => void;
}

const DetailModal: React.ForwardRefRenderFunction<DetailModalRefProps, IProps> = (
  { onChange },
  ref,
) => {
  const { typelist, productlist } = useContext(Context);
  const [info, setInfo] = useState({}) as any;
  const { visible, handleOpen, handleClose } = useModalState({
    afterOpen(record) {
      setInfo(record);
      if (record) {
        detailRun({
          openMessageTemplateId: record.openMessageTemplateId,
        });
      }
    },
    beforeClose: () => {
      form.resetFields();
    },
  });
  const [form] = Form.useForm<any>();

  const { run: detailRun } = useRequest(saasoperationOpenMessageFindMessageTemplate, {
    manual: true,
    onSuccess(data) {
      const ids = [];
      const list = (trans({ list: productlist, chilrenName: 'children' }) || []) as any;
      //所有列表
      for (const item of list) {
        if (
          data?.openMessageAppJoinVOS.find(
            (each) =>
              each.productAppId == item.productId && each.productAppType == item.productType,
          )
        ) {
          ids.push(item.id as never);
        }
      }
      console.log(ids, 'ids');
      form.setFieldsValue({
        ...data,
        appJoinDTOS: ids,
      });
    },
    throwOnError: true,
  });

  // 添加
  const { run: addRun, loading: addLoading } = useRequest(
    saasoperationOpenMessageAddMessageTemplate,
    {
      manual: true,
      onSuccess: () => {
        message.success('添加成功');
      },
    },
  );

  const { run: updateRun, loading: updateLoading } = useRequest(
    saasoperationOpenMessageUpdateMessageTemplate,
    {
      manual: true,
      onSuccess: () => {
        message.success('修改成功');
      },
    },
  );

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    const result = [];
    const list = trans({ list: productlist, chilrenName: 'children' });
    for (let item of list) {
      const each: any = item;
      const { productType, productId } = item;
      if (values.appJoinDTOS.includes(each?.id)) {
        result.push({ productAppType: productType, productAppId: productId } as never);
      }
    }
    // debugger;
    if (info?.openMessageTemplateId) {
      updateRun({
        ...values,
        appJoinDTOS: result,
        openMessageTemplateId: info?.openMessageTemplateId,
      });
    } else {
      await addRun({ ...values, appJoinDTOS: result });
    }
    onChange?.();
    handleClose();
  }, [addRun, form, handleClose, info?.openMessageTemplateId, onChange, productlist, updateRun]);

  /** 对外提供功能 */
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
  }));

  return (
    <Modal
      title={!info ? '添加消息' : '编辑消息'}
      width={500}
      visible={visible}
      onCancel={handleClose}
      onOk={handleOk}
      maskClosable={false}
      confirmLoading={addLoading}
    >
      <Form
        form={form}
        {...formItemLayout}
        initialValues={
          {
            /** 区号 */
          }
        }
      >
        <Form.Item
          required
          label="消息名称"
          name="msgName"
          rules={[{ required: true, message: '消息名称不能为空' }]}
        >
          <Input placeholder="请输入消息名称" />
        </Form.Item>
        <Form.Item
          required
          label="消息路径"
          name="msgUrl"
          rules={[{ required: true, message: '消息路径不能为空' }]}
        >
          <Input placeholder="请输入消息路径" />
        </Form.Item>
        <Form.Item
          name="msgType"
          label="分类"
          rules={[{ required: true, message: '分类不能为空' }]}
        >
          <TreeSelect
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            treeData={typelist}
            placeholder="请选择分类"
            treeDefaultExpandAll
            allowClear
            // multiple
          />
        </Form.Item>
        <Form.Item
          required
          label="Event事件"
          name="eventCode"
          rules={[{ required: true, message: 'Event事件不能为空' }]}
        >
          <Input placeholder="请输入Event事件" />
        </Form.Item>
        <Form.Item
          name="appJoinDTOS"
          label="适用产品"
          rules={[{ required: true, message: '适用产品不能为空' }]}
        >
          <TreeSelect
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            treeData={productlist}
            placeholder="请选择适用产品"
            treeDefaultExpandAll
            multiple
            allowClear
          />
        </Form.Item>
        <Form.Item
          required
          label="文档地址"
          name="docUrl"
          rules={[{ required: true, message: '文档地址不能为空' }]}
        >
          <Input placeholder="请输入文档地址" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
