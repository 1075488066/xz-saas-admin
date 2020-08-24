import React, { useState, useEffect } from 'react';
import { message, Upload } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { getSuffix } from '@/utils/index';
import { get } from '@/utils/request';
import Hashids from 'hashids';

const UploadImage = ({ onChange, storesysId = 1 }) => {
  const [fileList, setFileList] = useState([]);
  const [ossData, setOssData] = useState({});
  useEffect(() => {}, []);
  //获取上传凭证
  const genPolicy = file => {
    return get('/oss/direct/getPolicy', {
      fileName: file.name,
    }).then(({ code, data }) => {
      setOssData(data);
    });
  };
  const handleChange = ({ file, fileList }) => {
    console.log(fileList);
    setFileList([...fileList]);
    onChange(fileList);
  };
  const handleRemove = file => {
    setFileList(fileList.filter(d => d.uid !== file.uid));
  };

  const transformFile = async file => {
    let size = await getSize(file);
    const hashids = new Hashids(
      'xz-aliyunoss-upload',
      0,
      'abcdefghijklmnopqrstuvwxyz1234567890',
    );
    let filename =
      'file_' +
      hashids.encode(
        Date.now() + (Math.random() * (999 - 100) + 100).toFixed(0),
      );
    if (size) {
      filename += `-w${size.w}_h${size.h}`;
    }
    file.url = ossData.dir + filename + getSuffix(file.name);
    return file;
  };
  const getSize = file => {
    return new Promise(resolve => {
      if (!file.type.startsWith('image/')) {
        return resolve(null);
      }
      try {
        let fileReader = new FileReader();
        fileReader.readAsDataURL(file.getNative()); //根据图片路径读取图片
        fileReader.onload = function(e) {
          let img = new Image();
          img.src = this.result;
          img.onload = function() {
            return resolve({
              w: img.naturalWidth,
              h: img.naturalHeight,
            });
          };
          img.onerror = function() {
            return resolve(null);
          };
        };
      } catch (e) {
        return resolve(null);
      }
    });
  };
  const getExtraData = file => {
    return {
      key: file.url,
      OSSAccessKeyId: ossData.accessid,
      policy: ossData.policy,
      Signature: ossData.signature,
      success_action_status: '200',
      callback: ossData.callback,
    };
  };

  const beforeUpload = file => {
    return new Promise(async (resolve, reject) => {
      if (!storesysId) {
        message.warning('获取店铺id失败');
        return reject();
      }
      if (file.size > 10485760) {
        message.warning('所选图片不能超过10M~');
        return reject();
      }
      try {
        await genPolicy(file);
        return resolve();
      } catch (err) {
        return reject();
      }
    });
  };
  return (
    <Upload
      fileList={fileList}
      accept="image/gif,image/jpg,image/png,image/jpeg"
      action={ossData.host}
      listType="picture-card"
      name={'file'}
      onChange={handleChange}
      onRemove={handleRemove}
      transformFile={transformFile}
      data={getExtraData}
      beforeUpload={beforeUpload}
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
