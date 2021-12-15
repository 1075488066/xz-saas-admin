import React, { forwardRef, useCallback, useContext, useImperativeHandle, useState } from 'react';
import { Modal, Form, Input, message, Cascader, TreeSelect } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import {
  saasoperationOpenApiInfoAddApiInfo,
  saasoperationOpenApiInfoFindApiInfo,
  saasoperationOpenApiInfoUpdateApiInfo,
} from '../../service';
import Context from './Context';
import { trans } from '@/utils/tree';
import map from 'lodash/map';

const formItemLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 19,
  },
};

export interface DetailModalRefProps {
  open: () => void;
  close: () => void;
}

interface IProps {
  onChange?: () => void;
}

const DetailModal: React.ForwardRefRenderFunction<DetailModalRefProps, IProps> = (
  { onChange },
  ref,
) => {
  const { visible, handleOpen, handleClose } = useModalState({
    afterOpen(record) {
      setInfo(record);
      if (record) {
        detailRun({
          openApiInfoId: record.openApiInfoId,
        });
      }
    },
    beforeClose: () => {
      form.resetFields();
    },
  });
  const { typelist, productlist } = useContext(Context);
  const [data, setData] = useState({});
  const [info, setInfo] = useState({} as any);
  const [form] = Form.useForm<any>();

  const { run: detailRun } = useRequest(saasoperationOpenApiInfoFindApiInfo, {
    manual: true,
    onSuccess(data) {
      const ids = [];
      const list = (trans({ list: productlist, chilrenName: 'children' }) || []) as any;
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
      form.setFieldsValue({
        ...data, //值
        appJoinDTOS: ids,
      });
      console.log('ids', ids);
    },
    throwOnError: true,
  });
  // 添加
  const { run: addRun, loading: addLoading } = useRequest(saasoperationOpenApiInfoAddApiInfo, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功');
    },
  });

  //修改
  const { run: updateRun, loading: updateLoading } = useRequest(
    saasoperationOpenApiInfoUpdateApiInfo,
    {
      manual: true,
      onSuccess: () => {
        message.success('添加成功');
      },
    },
  );

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
    const list = trans({ list: productlist, chilrenName: 'children' });
    const result = [];
    for (let item of list) {
      const each: any = item;
      const { productType, productId } = item;
      if (values.appJoinDTOS.includes(each?.id)) {
        result.push({ productAppType: productType, productAppId: productId } as never);
      }
    }
    if (info?.openApiInfoId) {
      updateRun({ ...values, appJoinDTOS: result, openApiInfoId: info?.openApiInfoId });
    } else {
      await addRun({ ...values, appJoinDTOS: result });
    }
    onChange?.();
    handleClose();
  }, [addRun, form, handleClose, info?.openApiInfoId, onChange, productlist, updateRun]);

  /** 对外提供功能 */
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
  }));

  return (
    <Modal
      title={!info ? '添加api' : '编辑api'}
      width={500}
      visible={visible}
      onCancel={handleClose}
      onOk={handleOk}
      maskClosable={false}
      confirmLoading={addLoading}
    >
      <Form
        form={form}
        onValuesChange={(_, values) => {
          setData(values);
        }}
        {...formItemLayout}
        initialValues={{
          appJoinDTOS: [],
        }}
      >
        {/* {JSON.stringify(data)} */}
        <Form.Item
          required
          label="API名称"
          name="apiName"
          rules={[{ required: true, message: 'API名称不能为空' }]}
        >
          <Input placeholder="请输入API名称" />
        </Form.Item>
        <Form.Item
          label="接口描述"
          name="content"
          rules={[
            {
              required: true,
              message: '接口描述不能为空',
            },
          ]}
        >
          <Input.TextArea placeholder="请输入接口描述" />
        </Form.Item>
        <Form.Item
          name="apiType"
          label="分类"
          rules={[{ required: true, message: '分类不能为空' }]}
        >
          <TreeSelect
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            treeData={typelist}
            placeholder="请选择分类"
            treeDefaultExpandAll
            // multiple
          />
        </Form.Item>
        <Form.Item
          required
          label="接口限制"
          name="limitExplain"
          rules={[{ required: true, message: '接口限制不能为空' }]}
        >
          <Input placeholder="请输入接口限制" />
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
            allowClear
            multiple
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
        {/* <Form.Item
          required
          label="API编码"
          name="apiCode"
          rules={[{ required: true, message: 'API编码不能为空' }]}
        >
          <Input placeholder="请输入API编码" />
        </Form.Item> */}
        <Form.Item
          required
          label="API路径"
          name="apiUrl"
          rules={[{ required: true, message: 'API路径不能为空' }]}
        >
          <Input placeholder="请输入API路径" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
