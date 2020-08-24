import React, { useState, useMemo, useEffect } from 'react';
import { Upload, Modal, message, Tooltip } from 'antd';
import { CloudUploadOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { getUrl } from '@/configs/url';
import account from '@/utils/account';
let { userInfo } = account;
const { Dragger } = Upload;
const help = (
  <div>
    <div>
      1、当前仅支持csv格式文件（大小在10M以内），请使用Office
      2010及以上版本，否则可能出现乱码。
    </div>
    <div>2、必须严格按照模板内容填入客户数据，否则可能会出现导入异常。</div>
    <div>3、导入以手机号为唯一标识，当系统中已存在该手机号时无法导入。</div>
  </div>
);
const defaultProps = {
  title: '上传文件',
};
const UploadFile = ({
  title = defaultProps.title,
  children,
  onChange,
  storesysId = defaultProps.storesysId,
  onReset,
}) => {
  const [isShow, setIsShow] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [uploadUrl] = useState(
    '/client/tenantUserImportRecord/InformationImport',
  );
  useEffect(() => {}, []);
  const handleChange = ({ file, fileList }) => {
    if (file.status === 'done') {
      if (file.response.code !== 200) {
        fileList = fileList.map(d => {
          if (d.uid === file.uid) {
            d.status = 'error';
          }
          return d;
        });
      } else {
        message.success('上传成功!');
      }
    }
    setFileList([...fileList]);
    if (onChange) {
      onChange(fileList);
    }
  };
  const handleRemove = file => {
    let newList = fileList.filter(d => d.uid !== file.uid);
    setFileList([...newList]);
  };

  const beforeUpload = file => {
    return new Promise(async (resolve, reject) => {
      if (file.size > 10485760) {
        message.warning('所选文件不能超过10M~');
        return reject();
      }
      return resolve();
    });
  };
  const handleShow = () => {
    setIsShow(true);
  };
  const handleCancel = () => {
    setIsShow(false);
    setFileList([]);
    onReset();
  };
  const getExtraData = file => {
    return {};
  };
  const draggerBody = useMemo(() => {
    return (
      <>
        <p className="ant-upload-drag-icon">
          <CloudUploadOutlined />
        </p>
        <p className="ant-upload-text">请选择上传文件(或者将文件拖拽到此处)</p>
        <p style={{ marginTop: 20 }}>
          <Tooltip
            placement="topLeft"
            title={'密码:oudianyun888'}
            overlayStyle={{ maxWidth: 400 }}
          >
            <a
              href="https://v2.fangcloud.cn/share/ecda560bbf09984c32c381a4a1"
              onClick={e => {
                e.stopPropagation();
              }}
              // eslint-disable-next-line react/jsx-no-target-blank
              target="_blank"
              style={{ marginRight: 10 }}
            >
              下载模板
            </a>
          </Tooltip>
          <Tooltip
            placement="topLeft"
            title={help}
            overlayStyle={{ maxWidth: 400 }}
          >
            导入规则 <QuestionCircleOutlined />
          </Tooltip>
        </p>
      </>
    );
  }, []);
  return (
    <div className="">
      <div onClick={handleShow} style={{ display: 'inline-block' }}>
        {children}
      </div>
      <Modal
        visible={isShow}
        onCancel={handleCancel}
        onOk={handleCancel}
        maskClosable={false}
        title={title}
      >
        <div className="">
          <Dragger
            fileList={fileList}
            accept="file"
            action={getUrl(uploadUrl)}
            name={'file'}
            onChange={handleChange}
            onRemove={handleRemove}
            beforeUpload={beforeUpload}
            data={getExtraData}
            headers={{
              'x-storesys-id': localStorage.getItem('x-storesys-id') || '',
              'x-access-token': localStorage.getItem('token') || '',
              'x-token-time': localStorage.getItem('tokenTime') || '',
              'x-user-id': userInfo ? userInfo.saasUserOuterId : '',
            }}
            // multiple
          >
            {draggerBody}
          </Dragger>
        </div>
      </Modal>
    </div>
  );
};
export default UploadFile;
