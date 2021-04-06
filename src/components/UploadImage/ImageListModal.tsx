import React, { useState, useImperativeHandle, useContext, useRef } from 'react';
import { Modal, Button, message, Pagination } from 'antd';
import { useAntdTable } from 'ahooks';
import styled from 'styled-components';
import classNames from 'classnames';
import Cfg from '@/config/index';
import { selectOssImageListForTable } from '@/services/oss';
import { ali } from '@/utils/image';
import Context from './Context';
import UploadImageModal, { UploadImageModalRefProps } from './UploadImageModal';

export interface ImageListModalRefProps {
  open: (images?: string[]) => void;
  close: () => void;
}
interface IProps {
  onChange?: (value: string[]) => void;
}

const ImageListModal = React.forwardRef<ImageListModalRefProps, IProps>(({ onChange }, ref) => {
  const { maxLength, images } = useContext(Context);
  const [selectedImgs, setSelectedImgs] = useState<string[]>([]);
  const uploadImageModalRef = useRef<UploadImageModalRefProps>(null);

  // 加载图片列表
  const { tableProps, search, pagination } = useAntdTable(selectOssImageListForTable, {
    manual: true,
    defaultPageSize: 28,
    initialData: {
      total: 0,
      list: [],
    },
    formatResult: (res) => {
      return {
        ...res,
        list: res.list.map((img) => ({
          ...img,
          imageKey: Cfg.ossDomain + img.imageKey,
        })),
      };
    },
  });

  const handleSelect = ({ imageKey }) => {
    const index = selectedImgs.indexOf(imageKey);
    if (index > -1) {
      // 取消选择
      setSelectedImgs(
        selectedImgs.filter((_, i) => {
          return index !== i;
        }),
      );
    } else {
      if (maxLength > selectedImgs.length) {
        // 添加
        setSelectedImgs([...selectedImgs, imageKey]);
      } else {
        // 覆盖第一个
        setSelectedImgs([...selectedImgs.slice(1), imageKey]);
      }
    }
  };

  const handleChange = (imgs: string[]) => {
    onChange && onChange([...selectedImgs, ...imgs]);
    setVisible(false);
  };

  // ====================== Modal ======================
  const [visible, setVisible] = useState(false);
  const handleOpen = (images?: string[]) => {
    setVisible(true);
    setSelectedImgs(images || []);
    // 加载图片列表
    search.submit();
  };
  const handleClose = () => {
    setVisible(false);
  };
  const handleOk = () => {
    if (!selectedImgs.length) {
      message.error('请选择图片～');
      return;
    }
    onChange && onChange(selectedImgs);
    setVisible(false);
  };
  useImperativeHandle(ref, () => {
    return {
      open: handleOpen,
      close: handleClose,
    };
  });

  return (
    <Modal
      title="图片列表"
      centered
      visible={visible}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
      width={800}
      maskClosable={false}
    >
      <Button onClick={() => uploadImageModalRef.current?.open()}>上传图片</Button>
      <ImageListWrapper>
        {tableProps.dataSource.map((img) => {
          const index = selectedImgs.indexOf(img.imageKey);
          return (
            <li
              key={img.imageKey}
              onClick={() => handleSelect(img)}
              className={classNames({
                'upload-image-item__active': index > -1,
                'upload-image-item__disabled': index === -1 && maxLength <= selectedImgs.length,
              })}
            >
              {index > -1 && <span className="upload-image-item-tag">{index + 1}</span>}
              <div
                className="upload-image-item-img"
                style={{
                  backgroundImage: `url(${ali(img.imageKey, 88)})`,
                }}
              ></div>
            </li>
          );
        })}
      </ImageListWrapper>
      <Pagination
        style={{ textAlign: 'right' }}
        size="small"
        {...(pagination as any)}
        hideOnSinglePage
      />
      <UploadImageModal ref={uploadImageModalRef} onChange={handleChange} />
    </Modal>
  );
});

export default ImageListModal;

const ImageListWrapper = styled.ul`
  margin: 20px 0;
  display: flex;
  flex-wrap: wrap;
  li {
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 0 0 100px;
    height: 100px;
    overflow: hidden;
    border: 1px dashed #d9d9d9;
    padding: 5px;
    margin-right: 6px;
    margin-bottom: 6px;
    box-sizing: border-box;
    border-radius: 5px;
    position: relative;
    &.upload-image-item__active {
      border: 1px solid #1969f1;
    }
    &.upload-image-item__disabled {
      opacity: 0.5;
    }
    .upload-image-item-tag {
      position: absolute;
      right: 0;
      top: 0;
      color: #fff;
      width: 20px;
      height: 20px;
      background: #1969f1;
      text-align: center;
      line-height: 20px;
    }
    .upload-image-item-img {
      display: block;
      width: 100%;
      height: 100%;
      background-size: contain;
      background-position: center center;
      background-repeat: no-repeat;
    }
  }
`;
