import React, { useState, useImperativeHandle } from 'react';
import { Modal } from 'antd';
import UploadImage from './UploadImage';
import styles from './index.module.less';
interface CompParams {
  size: number;
  onChange: () => void;
}
const UploadImageDialog = ({ onChange = () => {}, size = 10 }: Partial<CompParams>, ref: any) => {
  const [visible, setVisible] = useState(false);

  const handleOk = () => {
    onChange();
    //关闭弹窗
    setVisible(false);
  };

  useImperativeHandle(ref, () => {
    return {
      open: () => setVisible(true),
      close: () => setVisible(false),
    };
  });

  return (
    <Modal
      wrapClassName={styles['upload-image-dialog']}
      title="上传图片"
      centered={true}
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={800}
      destroyOnClose={true}
    >
      <UploadImage size={size} />
    </Modal>
  );
};

export default React.forwardRef(UploadImageDialog);
