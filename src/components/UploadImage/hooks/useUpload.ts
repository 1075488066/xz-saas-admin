import { useRequest } from 'ahooks';
import { getSuffix, getHashids, getImageSize } from '@/utils/index';
import { genPolicy, GenPolicyRes } from '@/services/oss';
import { UploadFile } from 'antd/es/upload/interface';

//在上传之前转换文件
export const transformFileImage = async (file: UploadFile, ossData: GenPolicyRes) => {
  let filename = genFileName();
  let size = await getImageSize(file);
  if (size) {
    filename += `-w${size.w}_h${size.h}`;
  }
  file.url = ossData.dir + filename + getSuffix(file.name);
  return file;
};

export const transformFile = async (file: UploadFile, ossData: GenPolicyRes) => {
  let filename = genFileName();
  file.url = ossData.dir + filename + getSuffix(file.name);
  return file;
};

export const getExtraData = (file: UploadFile, ossData: GenPolicyRes) => {
  return {
    key: file.url,
    OSSAccessKeyId: ossData?.accessid,
    policy: ossData?.policy,
    Signature: ossData?.signature,
    success_action_status: '200',
    callback: ossData?.callback,
  };
};

const genFileName = () => {
  const hashids = getHashids('xz-aliyunoss-upload', 0, 'abcdefghijklmnopqrstuvwxyz1234567890');
  return 'file_' + hashids.encode(Date.now() + (Math.random() * (999 - 100) + 100).toFixed(0));
};

const useUpload = () => {
  // 获取上传凭证
  const { run: genPolicyRun } = useRequest(genPolicy, {
    manual: true,
    initialData: {} as GenPolicyRes,
    formatResult: ({ data }) => data,
  });

  return {
    genPolicyRun,
  };
};

export default useUpload;
