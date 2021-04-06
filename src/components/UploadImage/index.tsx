import React, { useRef, useImperativeHandle } from 'react';
import { Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useControllableValue } from 'ahooks';
import Context from './Context';
import SelectedImageList from './SelectedImageList';
import ImageListModal, { ImageListModalRefProps } from './ImageListModal';

export interface UploadRefProps {
  open: () => void;
}

interface IProps {
  style?: React.CSSProperties;
  maxLength?: number;
  value?: string[];
  onChange?: (value: string[]) => void;
  showUploadBtn?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  size?: number; // kb
}

const UploadImage = React.forwardRef<UploadRefProps, IProps>((props, ref) => {
  const {
    style,
    maxLength = Infinity,
    showUploadBtn = true,
    disabled = false,
    size = 1024, // 默认1M
    children,
  } = props;
  const [images, setImages] = useControllableValue(props, {
    defaultValue: [] as string[],
  });

  const imageListModalRef = useRef<ImageListModalRefProps>(null);

  const handleClick = () => {
    if (disabled) return;
    imageListModalRef.current?.open(images);
  };

  // 对外提供接口
  useImperativeHandle(ref, () => {
    return {
      open: () => imageListModalRef.current?.open(),
    };
  });

  return (
    <Context.Provider
      value={{ disabled, maxLength, images: images!, setImages, showUploadBtn, size }}
    >
      {showUploadBtn && (
        <div style={style}>
          <SelectedImageList>
            {!disabled && (
              <li onClick={handleClick}>
                {children || (
                  <Space size={4} direction="vertical" align="center" style={{ width: '100%' }}>
                    <PlusOutlined style={{ fontSize: 30, color: '#1969F1' }} />
                    <p style={{ color: '#909399', fontSize: 12, margin: 0 }}>点击上传</p>
                  </Space>
                )}
              </li>
            )}
          </SelectedImageList>
        </div>
      )}
      <ImageListModal ref={imageListModalRef} onChange={setImages} />
    </Context.Provider>
  );
});

UploadImage.defaultProps = {
  value: [],
};

export default UploadImage;
