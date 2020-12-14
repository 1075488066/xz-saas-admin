import React, { useState, useRef, useCallback, useImperativeHandle } from 'react';
import { message, Modal } from 'antd';
import SelectPage, { SelectPageRef } from './SelectPage';
import { FindSysPageconfigDataPageRes } from '@/services/pageList';

export interface SelectPageDialogRef {
  open: () => void;
  close: () => void;
}

interface IProps {
  pageconfigDataId?: number;
  onChange: (pageInfo: FindSysPageconfigDataPageRes) => void;
}

const SelectPageDialog: React.ForwardRefRenderFunction<SelectPageDialogRef, IProps> = (
  { pageconfigDataId, onChange },
  ref,
) => {
  const [visible, setVisible] = useState(false);
  const selectPage = useRef<SelectPageRef>(null);

  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  const handleOk = useCallback(() => {
    const pageInfo = selectPage.current?.getPageInfo();
    if (!pageInfo) {
      message.error('请选择页面～');
      return;
    }
    onChange(pageInfo);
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
      <SelectPage ref={selectPage} pageconfigDataId={pageconfigDataId} />
    </Modal>
  );
};

export default React.forwardRef(SelectPageDialog);
