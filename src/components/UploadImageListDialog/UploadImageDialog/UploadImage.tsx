/* eslint-disable jsx-a11y/alt-text */
import React, { useState, useCallback } from 'react';
import { message, Upload, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import Cfg from '@/config/index';
import { getSuffix, getHashids, getImageSize } from '@/utils/utils';
import { get } from '@/utils/request';

const genFileName = () => {
  const hashids = getHashids('xz-aliyunoss-upload', 0, 'abcdefghijklmnopqrstuvwxyz1234567890');
  return 'file_' + hashids.encode(Date.now() + (Math.random() * (999 - 100) + 100).toFixed(0));
};

function getBase64(file: File) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

const UploadImage = ({ onChange, size }: { onChange?: () => void; size: number }) => {
  const [fileList, setFileList]: any = useState([]);
  const [ossData, setOssData]: any = useState({});

  //获取上传凭证
  const genPolicy = useCallback((file) => {
    return get('/oss/operation/direct/getPolicy', {
      fileName: file.name,
    }).then(({ data }) => {
      setOssData(data);
    });
  }, []);

  //在上传之前转换文件
  const transformFile = async (file: any) => {
    let filename = genFileName();
    let size = await getImageSize(file);
    if (size) {
      filename += `-w${size.w}_h${size.h}`;
    }
    file.url = ossData.dir + filename + getSuffix(file.name);
    return file;
  };

  //调用接口的额外参数
  const getExtraData = (file: any) => {
    return {
      key: file.url,
      OSSAccessKeyId: ossData.accessid,
      policy: ossData.policy,
      Signature: ossData.signature,
      success_action_status: '200',
      callback: ossData.callback,
    };
  };

  const beforeUpload = (file: any): any => {
    return new Promise(async (resolve, reject) => {
      if (file.size > size * 1024 * 1024) {
        message.warning(`所选图片不能超过${size}M~`);
        return reject();
      }
      try {
        //上传之前获取凭证
        await genPolicy(file);
        return resolve();
      } catch (err) {
        return reject();
      }
    });
  };

  //上传图片回调
  const handleChange = ({ fileList }: any) => {
    setFileList([...fileList]);
  };

  const handlePreview = async (file: any) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }

    let previewImage = /https?:\/\//.test(file.url)
      ? file.url
      : Cfg.ossDomain + file.url || file.preview;

    Modal.success({
      icon: null,
      okText: '关闭',
      content: <img style={{ width: '100%' }} src={previewImage} />,
    });
  };

  return (
    <Upload
      fileList={fileList}
      accept="image/gif,image/jpg,image/png,image/jpeg"
      action={ossData.host}
      listType="picture-card"
      name="file"
      onChange={handleChange}
      transformFile={transformFile}
      data={getExtraData}
      beforeUpload={beforeUpload}
      showUploadList={{
        showPreviewIcon: true,
        showRemoveIcon: false,
      }}
      onPreview={handlePreview}
      multiple
    >
      <div>
        <PlusOutlined />
        <div className="ant-upload-text">上传图片</div>
      </div>
    </Upload>
  );
};

export default UploadImage;
