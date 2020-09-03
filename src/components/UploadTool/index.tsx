import React, {
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
  ReactNode,
  useMemo,
} from 'react';
import { PlusOutlined } from '@ant-design/icons';
import UploadImageListDialog from '@/components/UploadImageListDialog';
import PreviewList from './PreviewList';
import './index.less';

interface CompParams {
  maxLength: number;
  size: number;
  onChange: (filelist: string[] | string) => void;
  value: string[] | string;
  children: ReactNode;
  isPreview: boolean;
  style: any;
  disabled: boolean;
}

const DefaultWrap = (
  <div className="upload-card">
    <PlusOutlined />
    <div className="upload-text">上传图片</div>
  </div>
);

const UploadTool = (
  {
    maxLength = 9999,
    size = 10,
    onChange = () => {},
    value = [],
    children = DefaultWrap,
    isPreview = true,
    style = {},
    disabled = false,
  }: Partial<CompParams>,
  ref: any,
) => {
  const uploadImageListDialog: any = useRef();
  useImperativeHandle(ref, () => ({
    showModal: showModal,
    cancelModal: cancelModal,
  }));
  /**
   * 隐藏弹窗
   */
  const cancelModal = useCallback(() => {
    uploadImageListDialog.current.close();
  }, []);
  /**
   * 显示弹窗
   */
  const showModal = useCallback(() => {
    uploadImageListDialog.current.open();
  }, []);
  const uploadImageListDialogChange = (e: any) => {
    onChange(maxLength > 1 ? value.concat(e) : e[0]);
  };
  const calcCurrentMaxLength = useMemo(() => {
    let num = 0;
    if (Array.isArray(value)) {
      num = value.length;
    } else {
      num = value ? 1 : 0;
    }
    return num;
  }, [maxLength, value]);
  return (
    <div className="upload-tool-component" style={style}>
      {isPreview && (
        <PreviewList
          maxLength={maxLength}
          onChange={onChange}
          value={value}
          showModal={showModal}
          disabled={disabled}
        >
          {children}
        </PreviewList>
      )}
      <UploadImageListDialog
        ref={uploadImageListDialog}
        maxLength={maxLength - calcCurrentMaxLength}
        size={size}
        onChange={uploadImageListDialogChange}
      ></UploadImageListDialog>
    </div>
  );
};
export default forwardRef(UploadTool);
