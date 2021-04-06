import React, { useState, useCallback, useImperativeHandle, useContext } from 'react';
import { message, Modal, Upload, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { UploadFile } from 'antd/es/upload/interface';
import { MessageType } from 'antd/es/message';
import arrayMove from 'array-move';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useSetState } from 'ahooks';
import { getBase64 } from '@/utils/index';
import { GenPolicyRes } from '@/services/oss';
import { fetchPost } from '@/utils/request';
import Cfg from '@/config/index';
import useUpload, { transformFileImage, getExtraData } from './hooks/useUpload';
import DragableUploadListItem from './DragableUploadListItem';
import Context from './Context';

export interface UploadImageModalRefProps {
  open: () => void;
  close: () => void;
}
interface IProps {
  onChange: (imgs: string[]) => void;
}

// size:kb
const getSizeStr = (size) => {
  return size < 1024 ? `${size}KB` : `${size / 1024}MB`;
};

const defaultState = {
  fileList: [] as UploadFile[],
  uploading: false,
  previewVisible: false,
  previewImage: '',
  previewTitle: '',
};

const messageInst: MessageType | null = null;

const UploadImageModal = React.forwardRef<UploadImageModalRefProps, IProps>(({ onChange }, ref) => {
  const { size, maxLength } = useContext(Context);
  // 图片文件信息
  const [
    { fileList, uploading, previewVisible, previewImage, previewTitle },
    setState,
  ] = useSetState(defaultState);

  // 移除
  const onRemove = (file) => {
    setState((state) => {
      return {
        fileList: state.fileList.filter((item) => {
          return item !== file;
        }),
      };
    });
  };

  // 拖拽
  const moveRow = useCallback(
    (dragIndex, hoverIndex) => {
      setState({ fileList: arrayMove(fileList, dragIndex, hoverIndex) });
    },
    [fileList, setState],
  );

  // ====================== 预览 ======================
  const onPreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setState({
      previewImage: file.url || file.preview,
      previewVisible: true,
      previewTitle: file.name || file.url.substring(file.url.lastIndexOf('/') + 1),
    });
  };

  // ====================== Modal ======================

  const [visible, setVisible] = useState(false);
  const handleOpen = () => {
    setVisible(true);
  };
  const handleClose = () => {
    setVisible(false);
    setState(defaultState);
  };
  useImperativeHandle(ref, () => {
    return {
      open: handleOpen,
      close: handleClose,
    };
  });

  // ====================== 上传 ======================
  const { genPolicyRun } = useUpload();

  // 上传图片
  const uploadImgs = async (fileList: UploadFile[], ossData: GenPolicyRes) => {
    const imgs: string[] = [];
    for (let i = 0, len = fileList.length; i < len; i++) {
      let file = fileList[i];
      if (file.status) continue;
      // 修改文件名称
      file = await transformFileImage(file, ossData);
      const extraData = getExtraData(file, ossData);
      const form = new FormData();
      Object.keys(extraData).forEach((key) => {
        form.append(key, extraData[key]);
      });
      form.append('file', file.originFileObj!);
      // 设置进度条
      setState((state) => {
        return {
          fileList: state.fileList.map((it, index) => {
            if (i !== index) return it;
            return {
              ...it,
              status: 'uploading',
              percent: 0,
            };
          }),
        };
      });
      await fetchPost(ossData.host, form, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.lengthComputable) {
            const percent = ((progressEvent.loaded / progressEvent.total) * 100) | 0;
            setState((state) => {
              return {
                fileList: state.fileList.map((it, index) => {
                  if (i !== index) return it;
                  return {
                    ...it,
                    status: percent === 100 ? 'done' : it.status,
                    percent,
                  };
                }),
              };
            });
          }
        },
      });
      imgs.push(Cfg.ossDomain + file.url);
    }
    return imgs;
  };

  const handleUpload = async () => {
    for (const file of fileList) {
      if (file.size > size * 1024) {
        return message.error(`文件不能超过${getSizeStr(size)}`);
      }
    }
    if (
      !fileList.filter((file) => {
        return !file.status;
      }).length
    ) {
      return message.error('请选择图片～');
    }
    setState({
      uploading: true,
    });
    const ossData = await genPolicyRun();
    const imgs = await uploadImgs(fileList, ossData);
    setState({
      uploading: false,
    });
    onChange && onChange(imgs);
    handleClose();
  };

  const beforeUpload = (file) => {
    return false;
  };

  const handleChange = ({ fileList }) => {
    // if (fileList && fileList.length > maxLength) {
    //   if (!messageInst) {
    //     messageInst = message.error(`最多${maxLength}张`, () => {
    //       messageInst = null;
    //     });
    //   }
    //   return;
    // }
    setState({
      fileList: fileList.map((file) => {
        if (file.size > size * 1024) {
          file.status = 'error';
          file.error = `文件不能超过${getSizeStr(size)}`;
        }
        return { ...file };
      }),
    });
  };

  return (
    <React.Fragment>
      <Modal
        title="上传图片"
        width={800}
        centered
        visible={visible}
        onOk={handleUpload}
        onCancel={handleClose}
        maskClosable={false}
        okText="上传"
        confirmLoading={uploading}
      >
        <DndProvider backend={HTML5Backend}>
          <Upload
            accept="image/gif,image/jpg,image/png,image/jpeg,image/bmp"
            listType="picture-card"
            multiple
            beforeUpload={beforeUpload}
            onChange={handleChange}
            // beforeUpload={beforeUpload}
            fileList={fileList}
            onRemove={onRemove}
            onPreview={onPreview}
            disabled={uploading}
            maxCount={maxLength}
            itemRender={(originNode, file, currFileList) => (
              <DragableUploadListItem
                originNode={originNode}
                file={file}
                fileList={currFileList}
                moveRow={moveRow}
              />
            )}
          >
            <Space size={4} direction="vertical" align="center" style={{ width: '100%' }}>
              <PlusOutlined style={{ fontSize: 30, color: '#909399' }} />
              <p style={{ color: '#909399', fontSize: 12, margin: 0 }}>选择图片</p>
            </Space>
          </Upload>
        </DndProvider>
        <p style={{ color: '#969799', marginTop: 16 }}>
          支持 .jpg, .gif, .png, .bmp 格式，
          {maxLength < Infinity && `最多${maxLength}张，`}单个图片不超过 {getSizeStr(size)} 。
        </p>
      </Modal>
      {/* 预览 */}
      <Modal
        visible={previewVisible}
        title={previewTitle}
        footer={null}
        onCancel={() =>
          setState({
            previewVisible: false,
          })
        }
      >
        <img alt={previewTitle} style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </React.Fragment>
  );
});

export default UploadImageModal;
