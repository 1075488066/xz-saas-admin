import React, { forwardRef, useCallback, useContext, useImperativeHandle, useState } from 'react';
import { Modal, Form, Input, message, Cascader, TreeSelect } from 'antd';
import { useRequest } from 'ahooks';
import useModalState from '@/hooks/useModalState';
import {
  saasoperationOpenApiInfoAddApiInfo,
  saasoperationOpenApiInfoFindApiInfo,
} from '../../service';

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
    afterOpen(record) {},
    beforeClose: () => {
      form.resetFields();
    },
  });
  const [data, setData] = useState({});
  const [info, setInfo] = useState({} as any);
  const [form] = Form.useForm<any>();

  const { run: detailRun } = useRequest(saasoperationOpenApiInfoFindApiInfo, {
    manual: true,
    onSuccess(data) {
      form.setFieldsValue({
        ...data,
      });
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
  // const { run: updateRun, loading: updateLoading } = useRequest(Promise.resolve(), {
  //   manual: true,
  //   onSuccess: () => {
  //     message.success('添加成功');
  //   },
  // });

  const handleOk = useCallback(async () => {
    const values = await form.validateFields();
  }, [form]);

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
      ></Form>
    </Modal>
  );
};

export default forwardRef(DetailModal);
