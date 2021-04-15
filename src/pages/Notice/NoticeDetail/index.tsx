import React, { useEffect, useCallback, useRef, useState } from 'react';
import { useRequest, useHistory } from 'umi';
import { Form, Input, Select, Button, message, DatePicker } from 'antd';
import { Editor } from '@tinymce/tinymce-react';
import UploadImage from '@/components/UploadImage';
import FormSwitch from '@/components/FormSwitch/index';
import { storesysNoticeTypes, MainProductList } from '@/services/notice';
import Cfg from '@/config';
import { disabledDate } from '@/utils/index';
import { getSuffix, getHashids, getImageSize, getPageQuery } from '@/utils/utils';
import { get, post } from '@/utils/request';
import moment from 'moment';

const genFileName = () => {
  const hashids = getHashids('xz-aliyunoss-upload', 0, 'abcdefghijklmnopqrstuvwxyz1234567890');
  return `file_${hashids.encode(Date.now() + (Math.random() * (999 - 100) + 100).toFixed(0))}`;
};

const Detail: React.FC<{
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

  const handleEditorChange = (e) => {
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
        fontsize_formats: '8px 10px 12px 14px 16px 18px 24px 36px',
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

const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 19,
  },
};

const tailLayout = {
  wrapperCol: { offset: 3 },
};

const NoticeDetail: React.FC = () => {
  const { sysStoresysNoticeId } = getPageQuery();
  const [form] = Form.useForm();
  const history = useHistory();
  const [dataIsLoad, setDataIsLoad] = useState(false);
  const [storesysNoticeType, setStoresysNoticeType] = useState<number>(1);
  const { data: mainProductList } = useRequest(
    () => get('/saasoperation/sysMainProduct/findSysMainProductList'),
    {
      initialData: [],
    },
  );

  const loadData = async () => {
    const { data } = await get('/saasoperation/sysStoresysNotice/queryNoticeInfoById', {
      sysStoresysNoticeId: Number(sysStoresysNoticeId),
      scene: 0,
    });
    if (data) {
      form.setFieldsValue({
        ...data,
        picPath: data.picPath ? [data.picPath] : [],
        publishDate: data.publishDate ? moment(data.publishDate) : '',
      });
    }
    setDataIsLoad(true);
  };

  useEffect(() => {
    if (sysStoresysNoticeId) {
      loadData();
    } else {
      setDataIsLoad(true);
    }
  }, []);

  // 保存
  const onFinish = async (values) => {
    await post(
      sysStoresysNoticeId
        ? '/saasoperation/sysStoresysNotice/upNoticeInfo'
        : '/saasoperation/sysStoresysNotice/addNoticeInfo',
      {
        ...values,
        sysStoresysNoticeId: Number(sysStoresysNoticeId),
        // 宣发图片
        picPath: values.picPath && values.picPath.length > 0 ? values.picPath[0] : '',
        // 发布日期
        publishDate: values.publishDate ? values.publishDate.valueOf() : '',
      },
    );
    message.success('保存成功');
    history.goBack();
  };

  return (
    <Form
      {...layout}
      form={form}
      onFinish={onFinish}
      initialValues={{
        sysProductId: 1,
        storesysNoticeType: 1,
        storesysIsShow: 1,
      }}
    >
      <Form.Item
        label="产品线"
        name="sysProductId"
        rules={[{ required: true, message: '请选择产品线' }]}
      >
        <Select>
          {mainProductList.map(({ mainProductName, mainProductId }: MainProductList) => {
            return (
              <Select.Option value={mainProductId} key={mainProductId}>
                {mainProductName}
              </Select.Option>
            );
          })}
        </Select>
      </Form.Item>
      <Form.Item
        label="公告标题"
        name="storesysNoticeTitle"
        rules={[{ required: true, message: '请输入公告标题' }]}
      >
        <Input maxLength={80} />
      </Form.Item>
      <Form.Item
        label="公告类型"
        name="storesysNoticeType"
        rules={[{ required: true, message: '请选择公告类型' }]}
      >
        <Select<number> placeholder="请选择公告类型" onChange={setStoresysNoticeType}>
          {storesysNoticeTypes.map(({ label, value }) => {
            return (
              <Select.Option value={value} key={value}>
                {label}
              </Select.Option>
            );
          })}
        </Select>
      </Form.Item>
      <Form.Item label="是否显示" name="storesysIsShow" valuePropName="checked">
        <FormSwitch />
      </Form.Item>
      {storesysNoticeType === 1 && (
        <>
          <Form.Item
            label="宣发图片"
            name="picPath"
            rules={[{ required: true, message: '请上传宣发图片' }]}
          >
            <UploadImage maxLength={1} />
          </Form.Item>
          <Form.Item
            label="内容摘要"
            name="storesysNoticeIntro"
            rules={[{ required: true, message: '请输入内容摘要' }]}
          >
            <Input.TextArea />
          </Form.Item>
        </>
      )}
      {dataIsLoad ? (
        <Form.Item
          label="公告详情"
          name="storesysNoticeContent"
          rules={[{ required: true, message: '请输入详情' }]}
        >
          <Detail />
        </Form.Item>
      ) : null}
      {storesysNoticeType === 1 && (
        <Form.Item
          label="发布日期"
          name="publishDate"
          rules={[{ required: true, message: '请选择发布日期' }]}
        >
          <DatePicker disabledDate={disabledDate} />
        </Form.Item>
      )}
      <Form.Item {...tailLayout}>
        <Button type="primary" htmlType="submit">
          保存
        </Button>
      </Form.Item>
    </Form>
  );
};

export default NoticeDetail;
