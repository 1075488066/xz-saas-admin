import React from 'react';
import { Table, Form, Input, Select, Space, Button } from 'antd';
import './index.less';
import { useAntdTable } from 'ahooks';
import { get } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { SearchOutlined } from '@ant-design/icons';
import moment from 'moment';
import { getUniqueId } from '@/utils/utils';
import { PageContainer } from '@ant-design/pro-layout';
import { history } from 'umi';

interface PayItemTS {
  mobile: string;
  orderId: number;
  createDate: number;
  orderPayType: number;
  orderStatus: number;
  orderTotalAmount: number;
  phoneAreaCode: string;
  sysOrderDetailQueryVos: any;
}
interface Result {
  total: number;
  list: PayItemTS[];
}

interface VosItem {
  attrValue: string;
  orderDetailCount: number;
  orderDetailPrice: number;
  paidItemIcon: string;
  paidItemName: string;
}

const orderStatusList = [
  {
    id: 0,
    name: '待付款',
  },
  {
    id: 1,
    name: '待审核',
  },
  {
    id: 2,
    name: '订购成功',
  },
  {
    id: 3,
    name: '订单关闭',
  },
  {
    id: 4,
    name: '审核失败',
  },
];

const payType = [
  {
    id: 0,
    name: '扫码支付',
  },
  {
    id: 1,
    name: '汇款支付',
  },
  {
    id: -1,
    name: '尚未支付',
  },
];

const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};
const OrderManage: React.FC = () => {
  const [form] = Form.useForm();
  const getTableData = (
    { current, pageSize }: PaginatedParams[0],
    formData: Object,
  ): Promise<Result> => {
    return get('/saasoperation/sysOrder/findSysOrderPage', {
      currentPage: current,
      pageSize,
      ...formData,
    }).then((res) => {
      res.data.records.forEach((item: any) => {
        item.sysOrderDetailQueryVos.forEach((i: any) => {
          i.key = getUniqueId();
        });
      });
      return {
        total: res.data.total,
        list: res.data.records,
      };
    });
  };
  const { tableProps, search } = useAntdTable(getTableData, {
    defaultPageSize: 10,
    form,
  });

  const expandedRowRender = (record: PayItemTS, index: number) => {
    const columns = [
      {
        title: `订单编号：${record.orderId}`,
        width: 300,
        render: (text: any, record1: VosItem) => {
          return (
            <div className="add-table-order-id-box">
              <img src={record1.paidItemIcon} alt="" className="order-id-img" />
              <div>
                <div>{record1.paidItemName}</div>
                <div>{record1.attrValue}</div>
              </div>
            </div>
          );
        },
      },
      {
        title: `下单用户：${record.phoneAreaCode + record.mobile}`,
        width: 300,
        render: () => '-',
      },
      {
        title: `下单时间：${moment(record.createDate).format('YYYY-MM-DD HH:mm:ss')}`,
        dataIndex: 'createDate',
        width: 300,
        render: (text: any, record1: VosItem) => {
          return (
            <div className="public-class money-cell">
              <span>￥{record1.orderDetailPrice.toFixed(2)} </span>
              <span>x {record1.orderDetailCount} </span>
            </div>
          );
        },
      },
      {
        title: '操作',
        width: 300,
        dataIndex: 'd7',
        align: 'center',
        render: (text: any, record1: VosItem, _index: number) => {
          const obj = {
            children: (
              <div className="public-class opreat">
                <div>
                  {record.orderPayType === -1 ? '尚未支付' : payType[record.orderPayType].name}
                </div>
                <div>￥{record.orderTotalAmount}</div>
                <div>{orderStatusList[record.orderStatus].name}</div>
                {record.orderStatus === 1 && (
                  <Button
                    type="link"
                    style={{ fontSize: 12 }}
                    onClick={() => {
                      history.push({ pathname: '/payment/orderDetail', state: record.orderId });
                    }}
                  >
                    去审核
                  </Button>
                )}
              </div>
            ),
            props: {
              rowSpan: _index === 0 ? record.sysOrderDetailQueryVos.length : 0,
            },
          };

          return obj;
        },
      },
    ] as any;
    return (
      <Table
        className="expanded-rowRender-table"
        columns={columns}
        dataSource={record.sysOrderDetailQueryVos}
        pagination={false}
        key={record.sysOrderDetailQueryVos.key}
      />
    );
  };

  const renderContent = () => {
    const obj = {
      props: { colSpan: 4, rowSpan: 0 },
    };
    return obj;
  };
  const columns = [
    {
      title: '商品',
      width: 300,
      render: renderContent,
    },
    {
      title: '优惠内容',
      width: 300,
      render: renderContent,
    },
    {
      title: '单价（元）/数量',
      width: 300,
      render: renderContent,
    },
    {
      title: '实收金额（元）/订单状态',
      width: 300,
      align: 'center',
      render: renderContent,
    },
  ] as any;
  return (
    <PageContainer>
      <div className="query-form-container">
        <Form layout="inline" form={form}>
          <Form.Item label="订单编号" name="orderId">
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="下单用户" name="saasUserInnerId">
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="订单状态" name="orderStatus">
            <Select placeholder="全部" allowClear>
              {renderOptions(orderStatusList)}
            </Select>
          </Form.Item>
          <Form.Item label="支付方式" name="orderPayType">
            <Select placeholder="全部" allowClear>
              {renderOptions(payType)}
            </Select>
          </Form.Item>
          <Form.Item className="query-buttons">
            <Space size={16}>
              <Button type="primary" icon={<SearchOutlined />} onClick={() => search.submit()}>
                查询
              </Button>
              <Button onClick={() => form.resetFields()}>重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </div>
      <div className="query-table-container">
        <Table
          {...tableProps}
          columns={columns}
          rowKey="orderId"
          expandable={{
            expandedRowRender,
            defaultExpandAllRows: true,
            expandIconColumnIndex: -1,
            expandedRowKeys: tableProps.dataSource.map((item) => item.orderId),
          }}
        />
      </div>
    </PageContainer>
  );
};

export default OrderManage;
