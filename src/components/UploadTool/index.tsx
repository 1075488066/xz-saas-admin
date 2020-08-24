import React, {
  useMemo,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
  ReactNode,
} from 'react';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { getUniqueId } from '@/utils/utils';
import UploadImageListDialog from '@/components/UploadImageListDialog';
import { ali } from '@/utils/image';
import './index.less';

interface CompParams {
  maxLength: number;
  size: number;
  onChange: (filelist: string[]) => any;
  value: string[];
  children: ReactNode;
  isPreview: boolean;
  style: any;
}

const DefaultWrap = (
  <div className="upload-card">
    <PlusOutlined />
    <div className="upload-text">上传图片</div>
  </div>
);

const UploadTool = (
  {
    maxLength = 1,
    size = 10,
    onChange = () => {},
    value = [],
    children = DefaultWrap,
    isPreview = true,
    style = {},
  }: Partial<CompParams>,
  ref: any,
) => {
  const uploadImageListDialog: any = useRef();
  // 添加唯一Id
  const fileList = useMemo(() => {
    return value.map((url) => {
      let d = {
        uid: getUniqueId('file_'),
        url: url,
      };
      return d;
    });
  }, [value]);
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
  /**
   * 删除图片
   */
  const handleDelectItem = useCallback(
    (uid) => {
      onChange(fileList.filter((d) => d.uid !== uid).map((d) => d.url));
    },
    [fileList, onChange],
  );

  return (
    <div className="upload-tool-component" style={style}>
      {isPreview && (
        <div className="upload-tool-wrap">
          <div className="xz-upload-preview-list">
            {fileList.map((item) => (
              <div className="image-item" key={item.uid} onClick={() => {}}>
                <div className="image-box">
                  <img className="image" src={ali(item.url, 100)} alt=""></img>
                </div>
                <div className="mask">
                  <DeleteOutlined
                    onClick={() => {
                      handleDelectItem(item.uid);
                    }}
                  />
                </div>
              </div>
            ))}
            {fileList.length < maxLength && (
              <div className="image-item" key={'-99'} onClick={showModal}>
                {children}
              </div>
            )}
          </div>
        </div>
      )}
      <UploadImageListDialog
        ref={uploadImageListDialog}
        maxLength={maxLength - value.length}
        size={size}
        onChange={(e: string[]) => {
          onChange(value.concat(e));
        }}
      ></UploadImageListDialog>
    </div>
  );
};
export default forwardRef(UploadTool);
