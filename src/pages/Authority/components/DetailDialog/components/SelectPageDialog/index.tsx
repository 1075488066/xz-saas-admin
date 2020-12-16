import React, { useState, useRef, useCallback, useImperativeHandle } from 'react';
import { message, Modal } from 'antd';
import { PageListItem } from '@/services/pageList';
import SelectPage, { SelectPageRef } from './SelectPage';

export interface SelectPageDialogRef {
  open: () => void;
  close: () => void;
}

interface IProps {
  pageconfigDataId?: number;
  /** 主产品id */
  mainProductId: number;
  /** 子产品id */
  subProductId: number;
  onChange: (pageInfo: PageListItem) => void;
}

const SelectPageDialog: React.ForwardRefRenderFunction<SelectPageDialogRef, IProps> = (
  { pageconfigDataId, mainProductId, subProductId, onChange },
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
      bodyStyle={{
        height: 624,
      }}
      maskClosable={false}
      destroyOnClose
    >
      <SelectPage
        ref={selectPage}
        pageconfigDataId={pageconfigDataId}
        mainProductId={mainProductId}
        subProductId={subProductId}
      />
    </Modal>
  );
};

export default React.forwardRef(SelectPageDialog);
