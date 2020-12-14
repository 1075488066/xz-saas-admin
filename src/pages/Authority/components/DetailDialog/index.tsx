import React, { useImperativeHandle, useState, useRef, useEffect } from 'react';
import { Modal, message } from 'antd';
import { useRequest } from 'ahooks';
import { StoreValue } from '../../store';
import {
  addSysAuthFeatures,
  AddSysAuthFeaturesParams,
  updateSysAuthFeatures,
  getParentItem,
} from '@/services/authority';
import Detail from './detail';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
  onChange: () => void;
}
const DetailDialog = ({ state, dispatch, onChange }: PorpsValue, ref: any) => {
  const { currentProduct, currentNode, isEdit, authTree, isNoSet, noSetNode } = state;
  const [visible, setVisible] = useState(false);
  const detail: any = useRef(null);
  const addAuth = useRequest(addSysAuthFeatures, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      setVisible(false);
      onChange();
    },
  });
  const editAuth = useRequest(updateSysAuthFeatures, {
    manual: true,
    onSuccess: () => {
      message.success('修改成功!');
      setVisible(false);
      onChange();
    },
  });
  useEffect(() => {
    if (!visible && detail.current) {
      detail.current.form.resetFields();
      if (isEdit) {
        dispatch({
          type: 'setIsEdit',
          value: false,
        });
      }
    }
  }, [visible]);
  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  // 点击确定按钮
  const handleOk = () => {
    detail.current.form.validateFields().then((values: AddSysAuthFeaturesParams) => {
      if (!isEdit) {
        add(values);
      } else {
        edit(values);
      }
    });
  };
  const add = (values: AddSysAuthFeaturesParams) => {
    if (
      [0, 2].includes(values.authFeaturesType) &&
      (!values.menusIcon?.uncheckIcon || !values.menusIcon?.checkIcon)
    ) {
      message.warning('请设置图标');
      return;
    }
    const params: any = { ...values, ...values.menusIcon };
    delete params.menusIcon;
    params.mainProductId = currentProduct.mainProductId;
    params.authParentFeaturesId =
      currentNode.authFeaturesId !== undefined ? currentNode.authFeaturesId : -1;
    if (isNoSet) {
      params.pageconfigFuncId = noSetNode.pageconfigFuncId;
    }
    addAuth.run({ ...params });
  };
  const edit = (values: any) => {
    if (
      [0, 2].includes(values.authFeaturesType) &&
      (!values.menusIcon?.uncheckIcon || !values.menusIcon?.checkIcon)
    ) {
      message.warning('请设置图标');
      return;
    }
    let params = { ...values, ...values.menusIcon };
    delete params.menusIcon;
    let item = getParentItem(authTree, currentNode.authParentFeaturesId);
    params.mainProductId = currentProduct.mainProductId;
    params.authParentFeaturesId =
      currentNode.authParentFeaturesId !== -1 ? item.authFeaturesId : -1;
    params.authFeaturesId = currentNode.authFeaturesId;
    editAuth.run({ ...params });
  };

  return (
    <Modal
      title={isEdit ? '修改权限' : '新增权限'}
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={960}
      maskClosable={false}
      destroyOnClose
      confirmLoading={addAuth.loading}
    >
      <Detail ref={detail} state={state} dispatch={dispatch} />
    </Modal>
  );
};

export default React.forwardRef(DetailDialog);
