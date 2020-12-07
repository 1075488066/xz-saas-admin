import React, { useRef, useCallback } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { get, post } from '@/utils/request';
import Cfg from '@/config';
import { getSuffix, getHashids, getImageSize, getPageQuery } from '@/utils/utils';

const genFileName = () => {
  const hashids = getHashids('xz-aliyunoss-upload', 0, 'abcdefghijklmnopqrstuvwxyz1234567890');
  return `file_${hashids.encode(Date.now() + (Math.random() * (999 - 100) + 100).toFixed(0))}`;
};

const RichText: React.FC<{
  value?: string;
  onChange?: (value: string) => void;
}> = ({ value = '', onChange }) => {
  const oEditor = useRef<any>(null);
  // 获取上传凭证
  const genPolicy = useCallback((fileName) => {
    return get(
      '/oss/operation/direct/getPolicy',
      {
        fileName,
      },
      {
        headers: {
          'x-access-token': 'b4bb53c87af5eaf7440f1d9f39055dfbc87b2571',
          'x-storesys-id': '54VZM7NQ3G',
          'x-token-time': '1596685593101',
          'x-user-id': 'SA00000018',
        },
      },
    ).then(({ data }) => {
      return data;
    });
  }, []);

  const handleEditorChange = (e: any) => {
    if (onChange) {
      onChange(e.target.getContent());
    }
  };
  return (
    <Editor
      ref={oEditor}
      initialValue={value}
      init={{
        language_url: '/tinymce/zh_CN.js',
        language: 'zh_CN',
        height: 500,
        menubar: false,
        // plugins: [
        //   'advlist autolink lists link image',
        //   'charmap print preview anchor help',
        //   'searchreplace visualblocks code',
        //   'insertdatetime media table paste wordcount',
        // ],
        plugins: 'link lists image code table colorpicker textcolor wordcount contextmenu',
        toolbar:
          'bold italic underline strikethrough | fontsizeselect | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist | outdent indent blockquote | undo redo | image code | removeformat',
        images_upload_handler: async (blobInfo: any, success: any, failure: any) => {
          // 上传之前获取凭证
          const ossData: any = await genPolicy(blobInfo.filename());
          let filename = genFileName();
          const size = await getImageSize(blobInfo.blob());
          if (size) {
            filename += `-w${size.w}_h${size.h}`;
          }
          const key = ossData.dir + filename + getSuffix(blobInfo.filename());

          const formData = new FormData();
          formData.append('key', key);
          formData.append('OSSAccessKeyId', ossData.accessid);
          formData.append('policy', ossData.policy);
          formData.append('Signature', ossData.signature);
          formData.append('success_action_status', '200');
          formData.append('callback', ossData.callback);
          formData.append('file', blobInfo.blob(), blobInfo.filename());

          const result = await post(ossData.host, formData);

          if (result.code * 1 === 200) {
            success(Cfg.ossDomain + key);
          } else {
            failure('上传失败');
          }
        },
      }}
      onChange={handleEditorChange}
    />
  );
};

export default RichText;
