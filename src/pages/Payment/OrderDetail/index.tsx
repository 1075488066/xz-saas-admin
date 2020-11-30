import React, { useEffect, useState } from 'react';
import './index.less';
import { PageContainer } from '@ant-design/pro-layout';
import { Table, Space, Form, Input, message, Button } from 'antd';
import {
  FindOrderDetailInfo,
  Info,
  findOrderInfo,
  agree,
  Agree,
} from '../../../services/orderDetail';
import { useHistory, useLocation } from 'umi';
import moment from 'moment';
import { ali } from '@/utils/image';

const layout = {
  labelCol: {
    span: 3,
  },
};

const OrderDetail: React.FC<{}> = ({}) => {
  const { state } = useLocation();
  const history = useHistory();
  const [form] = Form.useForm();
  const [info, setInfo] = useState<Partial<Info>>({});

  const orderStatusList = ['待付款', '待审核', '订购成功', '订单关闭'];

  const columns = [
    {
      title: '用户',
      dataIndex: 'paidItemIcon',
      render: (text: string, record: FindOrderDetailInfo) => {
        return (
          <div className="user-box">
            <img src={ali(record.paidItemIcon, 66)} alt="" />
            <div className="right-content">
              <div>{record.paidItemName}</div>
              <div className="rules">{record.attrValue}</div>
            </div>
          </div>
        );
      },
    },
    {
      title: '优惠内容',
      dataIndex: 'paidItemAttrName',
      align: 'center',
      render: () => '-',
    },

    {
      title: '单价',
      dataIndex: 'orderDetailPrice',
    },
    {
      title: '数量',
      dataIndex: 'orderDetailCount',
    },
    {
      title: '小计',
      align: 'center',
      render: (record: FindOrderDetailInfo) => {
        return record.orderDetailCount * record.orderDetailPrice;
      },
    },
  ] as any;
  const findOrderInfoFetch = async () => {
    const { data } = await findOrderInfo({ orderId: state });
    console.log(data);
    setInfo(data);
  };
  useEffect(() => {
    findOrderInfoFetch();
  }, []);
  const getToTalPrice = (): string => {
    const { findOrderDetailInfos } = info;
    if (findOrderDetailInfos) {
      const priceStr = findOrderDetailInfos
        .reduce((pre: number, next: FindOrderDetailInfo) => {
          return pre + next.orderDetailPrice * next.orderDetailCount;
        }, 0)
        .toFixed(2);
      return parseFloat(priceStr).toLocaleString();
    }
    return '0';
  };

  const getPayType = () => {
    const { orderPayType }: Partial<Info> = info;
    if (orderPayType === 0 || orderPayType === 1) {
      return ['扫码支付', '汇款支付'][orderPayType];
    } else if (orderPayType === -1) {
      return '尚未支付';
    } else {
      return '';
    }
  };

  const handleAgreeFetch = async (orderStatus: number) => {
    const values = await form.validateFields();
    const params: Agree = {
      orderId: state,
      remark: values.remark,
      orderStatus,
    };
    await agree(params);
    message.success(orderStatus === 2 ? '审核通过完成' : '审核已拒绝');
    history.push('/payment/orderManage');
  };
  return (
    <PageContainer>
      <div className="order-detail-page">
        <div className="order-detail-page-top">
          <div className="top-left">
            {info.orderStatus !== undefined && (
              <>
                <div className="status-tag">{orderStatusList[info.orderStatus]}</div>
                <div>{orderStatusList[info.orderStatus]}...</div>
              </>
            )}
          </div>
          <div className="top-right">
            <div className="money-box">
              <div>
                应付：
                <span>￥{getToTalPrice()}</span>
              </div>
              <div>支付方式：{getPayType()}</div>
            </div>
            <div className="order-code-box">
              <div>订购单号：{info.orderId}</div>
              <div>创建时间：{moment(info.createDate).format('YYYY-MM-DD HH:mm:ss')}</div>
              {/* <div>订单来源：线上订购</div> */}
            </div>
          </div>
        </div>
        <div className="order-detail-page-middle">
          <div className="middle-title">
            <div>订购系统：{info.storesysName}</div>
            <div>
              下单用户：{info.phoneAreaCode + ' ' || ''}
              {info.mobile || ''}
            </div>
          </div>
          <Table
            columns={columns}
            rowKey="orderDetailId"
            dataSource={info.findOrderDetailInfos || []}
            pagination={false}
          />
          <div className="table-total-price-box">
            <div>
              合计：
              <span>¥{getToTalPrice()}</span>
            </div>
            <div>
              应付款：<span className="primary-price">¥{getToTalPrice()}</span>
            </div>
          </div>
        </div>
        <div className="order-detail-page-bottom">
          <div className="bottom-title-box">汇款信息</div>
          <Form {...layout} style={{ marginTop: 24 }} form={form} scrollToFirstError>
            <Form.Item label="付款户名" style={{ marginBottom: 10 }}>
              {info.payName}
            </Form.Item>
            <Form.Item label="付款账号" style={{ marginBottom: 10 }}>
              {info.payAccount}
            </Form.Item>
            <Form.Item label="付款时间" style={{ marginBottom: 10 }}>
              {moment(info.payTime).format('YYYY-MM-DD HH:mm:ss')}
            </Form.Item>
            <Form.Item label="备注" name="remark" rules={[{ required: true, message: '请请输入' }]}>
              <Input.TextArea placeholder="请输入" style={{ width: 400 }} maxLength={255} />
            </Form.Item>
          </Form>
        </div>
        <div className="footer-btns">
          <Space>
            <Button className="cancel-btn" onClick={() => history.goBack()}>
              取消
            </Button>
            <Button className="refuse-btn" onClick={() => handleAgreeFetch(3)}>
              审核拒绝
            </Button>
            <Button className="agree-btn" onClick={() => handleAgreeFetch(2)}>
              审核通过
            </Button>
          </Space>
        </div>
      </div>
    </PageContainer>
  );
};

export default OrderDetail;
