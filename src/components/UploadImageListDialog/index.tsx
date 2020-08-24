import React, { useState, useImperativeHandle, useRef } from 'react';
import { Modal, message } from 'antd';
import styles from './index.module.less';
import UploadImageList from './UploadImageList';
interface CompParams {
  maxLength: number;
  size: number;
  onChange: (filelist: string[]) => any;
  value: string[];
}
const UploadImageListDialog = (
  { value = [], onChange = () => {}, maxLength = 1 }: Partial<CompParams>,
  ref: any,
) => {
  const [visible, setVisible] = useState(false);
  const uploadImageList: any = useRef();

  const handleOk = () => {
    let imgs = uploadImageList.current.getSelectedImgs();

    if (!imgs || !imgs.length) {
      return message.error('请选择图片～');
    }

    onChange(imgs);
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
      wrapClassName={styles['upload-image-list-dialog']}
      title="图片列表"
      centered={true}
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={800}
      destroyOnClose={true}
    >
      <UploadImageList ref={uploadImageList} value={value} maxLength={maxLength} />
    </Modal>
  );
};

export default React.forwardRef(UploadImageListDialog);
