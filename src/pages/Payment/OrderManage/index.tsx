import React from 'react';
import { Table, Form, Input, Select } from 'antd';
import './index.less';

interface Record {
  code?: string;
  key?: number;
  name?: string;
  time?: number;
  price?: number;
}

const OrderManage: React.FC = () => {
  const dataOne = [
    {
      key: 0,
      name: '嗯嗯',
      code: '4535345',
      time: 121214,
    },
    {
      key: 1,
      name: '问问',
      code: '2222222',
      time: 121214,
    },
  ];

  const expandedRowRender = (record: Record, index: number) => {
    const data = [];
    for (let i = 0; i < 3; i += 1) {
      data.push({
        key: i,
        date: '2014-12-24 23:12:00',
        name: 'This is production name',
        upgradeNum: 'Upgraded: 56',
        price: 99,
        d7: 'hjj',
      });
    }
    const columns = [
      {
        title: `订单编号：${dataOne[index].code}`,
        width: 200,
        dataIndex: 'date',
      },
      { title: `下单用户：${dataOne[index].name}`, width: 300, dataIndex: 'name' },
      {
        title: `下单时间：${dataOne[index].time}`,
        dataIndex: 'price',
        render: (text: any, record1: Record) => {
          return <span>{record1.price} X1</span>;
        },
      },
      {
        title: '2',
        width: 200,
        dataIndex: 'd7',
        align: 'center',
        render: (text: any, record2: Record, _index: number) => {
          const obj = {
            children: (
              <>
                <div>汇款支付</div>
                <div>￥1155.2</div>
              </>
            ),
            props: {
              rowSpan: _index === 0 ? data.length : 0,
            },
          };

          return obj;
        },
      },
    ] as any;

    return <Table columns={columns} dataSource={data} pagination={false} />;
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
      width: 200,
      render: renderContent,
    },
    {
      title: '优惠内容',
      width: 300,
      render: renderContent,
    },
    {
      title: '单价（元）/数量',
      render: renderContent,
    },
    {
      title: '实收金额（元）/订单状态',
      width: 200,
      align: 'center',
      render: renderContent,
    },
  ] as any;
  return (
    <>
      <div className="query-form-container">
        <Form layout="inline">
          <Form.Item label="订单编号" name="a">
            <Input />
          </Form.Item>
          <Form.Item label="订单编号" name="a">
            <Select placeholder="全部" allowClear />
          </Form.Item>
          <Form.Item label="订单状态" name="a">
            <Select placeholder="全部" allowClear />
          </Form.Item>
          <Form.Item label="支付方式" name="a">
            <Select placeholder="全部" allowClear />
          </Form.Item>
        </Form>
      </div>
      <div className="query-table-container">
        <Table
          columns={columns}
          dataSource={dataOne}
          expandable={{
            defaultExpandAllRows: true,
            expandedRowRender,
            expandIconColumnIndex: -1,
            indentSize: 0,
          }}
        />
      </div>
    </>
  );
};

export default OrderManage;
