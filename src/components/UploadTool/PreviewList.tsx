import React, { useMemo, useCallback, ReactNode } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { getUniqueId } from '@/utils/utils';
import { ali } from '@/utils/image';
import './index.less';

interface CompParams {
  maxLength: number;
  size: number;
  onChange: (filelist: string[] | string) => void;
  value: string[] | string;
  children: ReactNode;
  isPreview: boolean;
  style: any;
  showModal: () => void;
  disabled: boolean;
}

const PreviewList = ({
  maxLength = 9999,
  onChange = () => {},
  value,
  children,
  showModal = () => {},
  disabled,
}: Partial<CompParams>) => {
  // 添加唯一Id
  const fileList = useMemo(() => {
    return (Array.isArray(value) ? value : value ? [value] : []).map((url) => {
      let d = {
        uid: getUniqueId('file_'),
        url: url,
      };
      return d;
    });
  }, [value]);
  /**
   * 删除图片
   */
  const handleDelectItem = useCallback(
    (uid) => {
      let values = fileList.filter((d) => d.uid !== uid).map((d) => d.url);
      onChange(maxLength > 1 ? values : '');
    },
    [fileList, onChange],
  );

  return (
    <div className="upload-tool-wrap">
      <div className="xz-upload-preview-list">
        {fileList.map((item) => (
          <div className="image-item" key={item.uid} onClick={() => {}}>
            <div className="image-box">
              <img className="image" src={ali(item.url, 100)} alt=""></img>
            </div>
            {!disabled && (
              <div className="mask">
                <DeleteOutlined
                  onClick={() => {
                    handleDelectItem(item.uid);
                  }}
                />
              </div>
            )}
          </div>
        ))}
        {fileList.length < maxLength && (
          <div
            className="image-item"
            key={'-99'}
            onClick={() => {
              if (disabled) {
                return;
              }
              showModal();
            }}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
export default PreviewList;
