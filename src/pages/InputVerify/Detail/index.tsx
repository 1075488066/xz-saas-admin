import React, { useState } from 'react';
import { useRequest } from 'ahooks';
import { Space, Card, Descriptions, Button, message, Input, Modal, Form, Image } from 'antd';
import moment from 'moment';
import { useHistory } from 'umi';
import styled from 'styled-components';
import { fetchPost } from '@/utils/request';
import { getName } from '@/utils/address';
import useQuery, { NumberType } from '@/hooks/useQuery';

const Wrapper = styled.div`
  padding-bottom: 100px;
  img {
    width: 80px;
    margin-right: 16px;
  }
  .btns-box {
    position: fixed;
    right: 24px;
    bottom: 0;
    left: 230px;
    height: 72px;
    line-height: 72px;
    text-align: center;
    background: #fff;
    box-shadow: 0px -1px 4px 0px rgba(0, 21, 41, 0.12);
  }
`;

const ArtificialPersonIdNoTypeOptions = [{ value: 0, label: '大陆身份证' }];

const ViewAuth = () => {
  const [{ merchantInfoId }] = useQuery({
    merchantInfoId: NumberType,
  });
  const history = useHistory();
  const { data } = useRequest(
    () =>
      fetchPost('/saasoperation/sysMerchantInfo/selectMerchantInfo', {
        id: merchantInfoId,
      }),
    {
      formatResult: ({ data }) => data as any,
    },
  );

  const { run: checkMerInfoRun } = useRequest(
    (params) => fetchPost('/saasoperation/sysMerchantInfo/checkMerInfo', params),
    {
      manual: true,
      onSuccess: () => {
        message.success('操作成功');
        history.goBack();
      },
    },
  );
  const [visible, setVisible] = useState(false);
  const handleVerify = async (checkType: number, failReason: string = '') => {
    if (checkType === 1) {
      Modal.confirm({
        title: '提示',
        content: '确定审核通过吗？',
        onOk: () => {
          checkMerInfoRun({
            failReason,
            merInfoId: merchantInfoId,
            checkType,
          });
        },
      });
    } else {
      await checkMerInfoRun({
        failReason,
        merInfoId: merchantInfoId,
        checkType,
      });
    }
  };
  const [form] = Form.useForm();
  const handleOk = async () => {
    try {
      const { failReason } = await form.validateFields();
      handleVerify(0, failReason);
    } catch (e) {
      // e
    }
  };

  return (
    <Wrapper>
      {!!data && (
        <Space size={16} direction="vertical">
          <Card title="主体信息">
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="主体类型">
                {
                  [
                    { label: '企业', value: 0 },
                    { label: '个体户', value: 1 },
                    { label: '个人', value: 2 },
                  ].find((it) => it.value === data.merchantAccountType)?.label
                }
              </Descriptions.Item>
            </Descriptions>
          </Card>
          <Card title="企业信息">
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="企业名称">{data.companyName}</Descriptions.Item>
              <Descriptions.Item label="注册地址">
                {getName(data.companyRegPcdCode)}
                {data.companyRegAddress}
              </Descriptions.Item>
              <Descriptions.Item label="统一社会信用代码">{data.companyNo}</Descriptions.Item>
              <Descriptions.Item label="营业期限">
                {data.companyNoIndefinite === 0 ? (
                  <Space size={8}>
                    <span>区间有效</span>
                    <span>{moment(data.companyNoStartExpiry).format('YYYY-MM-DD')}</span>
                    <span>至</span>
                    <span>{moment(data.companyNoEndExpiry).format('YYYY-MM-DD')}</span>
                  </Space>
                ) : (
                  <Space size={8}>
                    <span>长期有效</span>
                    <span>{moment(data.companyNoStartExpiry).format('YYYY-MM-DD')}</span>
                  </Space>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="统一社会信用代码证">
                <Image src={data.companyNoFile} alt="统一社会信用代码证" />
              </Descriptions.Item>
              <Descriptions.Item label="企业名称">{data.companyName}</Descriptions.Item>
            </Descriptions>
          </Card>
          <Card title={data.merchantAccountType === 2 ? '个人信息' : '法人信息'}>
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="证件类型">
                {
                  ArtificialPersonIdNoTypeOptions.find(
                    (it) => it.value === data.artificialPersonIdNoType,
                  )?.label
                }
              </Descriptions.Item>
              <Descriptions.Item label={data.merchantAccountType === 2 ? '姓名' : '法定代表人姓名'}>
                {data.artificialPersonName}
              </Descriptions.Item>
              <Descriptions.Item label="证件号码">{data.artificialPersonIdNo}</Descriptions.Item>
              <Descriptions.Item label="出生日期">
                {moment(data.artificialPersonBirthday).format('YYYY-MM-DD')}
              </Descriptions.Item>
              {data.merchantAccountType !== 2 && (
                <Descriptions.Item label="法人手机号">
                  {data.artificialPersonMobile}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="证件有效期">
                {data.artificialPersonIdExpiryType === 0 ? (
                  <Space size={8}>
                    <span>区间有效</span>
                    <span>{moment(data.artificialPersonIdStart).format('YYYY-MM-DD')}</span>
                    <span>至</span>
                    <span>{moment(data.artificialPersonIdExpiry).format('YYYY-MM-DD')}</span>
                  </Space>
                ) : (
                  <Space size={8}>
                    <span>长期有效</span>
                    <span>{moment(data.artificialPersonIdStart).format('YYYY-MM-DD')}</span>
                  </Space>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="手持证件照">
                <Image src={data.artificialPersonWithIdCard} alt="手持证件照" />
              </Descriptions.Item>
              <Descriptions.Item label="证件照正面">
                <Image src={data.idCardFront} alt="证件照正面" />
              </Descriptions.Item>
              <Descriptions.Item label="证件照反面">
                <Image src={data.idCardBack} alt="证件照反面" />
              </Descriptions.Item>
            </Descriptions>
          </Card>
          <Card title="联系人信息">
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="联系人姓名">{data.contactName}</Descriptions.Item>
              <Descriptions.Item label="手机号">{data.smsMobile}</Descriptions.Item>
              <Descriptions.Item label="常用邮箱">{data.contactEmail}</Descriptions.Item>
            </Descriptions>
          </Card>
          <Card title="经营信息">
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="商户名称">{data.merchantName}</Descriptions.Item>
              <Descriptions.Item label="经营地址">
                {getName(data.merchantPcdCode)}
                {data.merchantAddress}
              </Descriptions.Item>
              <Descriptions.Item label="门店门头照片">
                <Image src={data.merchantDoorPic} alt="门店门头照片" />
              </Descriptions.Item>
              <Descriptions.Item label="门店内景照片">
                <Image src={data.merchantInnerPic} alt="门店内景照片" />
              </Descriptions.Item>
              <Descriptions.Item label="收银台照片">
                <Image src={data.merchantCheckoutPic} alt="收银台照片" />
              </Descriptions.Item>
              <Descriptions.Item label="补充信息">
                {/* <Image src={data.ee} alt="补充信息" /> */}
              </Descriptions.Item>
            </Descriptions>
          </Card>
          <Card title="协议信息">
            <Descriptions column={1} labelStyle={{ width: 160, justifyContent: 'flex-end' }}>
              <Descriptions.Item label="合同照片">
                {data.contractPic
                  ?.split(',')
                  .filter(Boolean)
                  .map((img) => {
                    return <Image src={img} alt="合同照片" />;
                  })}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Space>
      )}
      <div className="btns-box">
        <Space size={16}>
          <Button onClick={() => history.goBack()}>取消</Button>
          <Button
            onClick={() => {
              form.resetFields();
              setVisible(true);
            }}
          >
            初审拒绝
          </Button>
          <Button onClick={() => handleVerify(1)} type="primary">
            初审通过
          </Button>
        </Space>
      </div>

      <Modal
        title="初审拒绝"
        visible={visible}
        width={500}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
      >
        <Form form={form} component={false}>
          <Form.Item
            label="拒绝原因"
            name="failReason"
            rules={[{ required: true, message: '请输入拒绝原因' }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </Wrapper>
  );
};

export default ViewAuth;
