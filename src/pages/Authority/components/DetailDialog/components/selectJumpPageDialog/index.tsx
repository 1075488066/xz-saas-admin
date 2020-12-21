import React, { useState, useRef, useCallback, useImperativeHandle } from 'react';
import { Modal, message } from 'antd';
import { FindSysAuthFeaturesTreeRes } from '@/services/authority';
import SelectJumpPage, { SelectJumpPageRef } from './SelectJumpPage';

export interface SelectJumpPageDialogRef {
  open: () => void;
  close: () => void;
}

interface IProps {
  /** 跳转关联页面的id */
  linkFeaturesId?: number;
  /** 主产品id */
  mainProductId: number;
  /** 当前编辑的权限id  */
  currentAuthFeaturesId: number;
  onChange: (authFeaturesInfo: FindSysAuthFeaturesTreeRes) => void;
}

const SelectJumpPageDialog: React.ForwardRefRenderFunction<SelectJumpPageDialogRef, IProps> = (
  { linkFeaturesId, mainProductId, currentAuthFeaturesId, onChange },
  ref,
) => {
  const [visible, setVisible] = useState(false);
  const selectJumpPage = useRef<SelectJumpPageRef>(null);

  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  const handleOk = useCallback(() => {
    const linkFeaturesInfo = selectJumpPage.current?.getLinkFeaturesInfo();
    if (!linkFeaturesInfo) {
      message.error('请选择跳转页面～');
      return;
    }
    if (linkFeaturesInfo.isPage !== 1) {
      message.error('请选择页面节点');
      return;
    }
    onChange(linkFeaturesInfo);
    setVisible(false);
  }, [onChange]);

  return (
    <Modal
      title="选择页面"
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={960}
      maskClosable={false}
      destroyOnClose
    >
      <SelectJumpPage
        ref={selectJumpPage}
        mainProductId={mainProductId}
        linkFeaturesId={linkFeaturesId}
        currentAuthFeaturesId={currentAuthFeaturesId}
      />
    </Modal>
  );
};

export default React.forwardRef(SelectJumpPageDialog);
