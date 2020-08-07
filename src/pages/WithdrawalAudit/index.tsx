import React from 'react';
import { Table, Divider, Form, Input, Button, Select, Row, Col, Card } from 'antd';
import { useFormTable } from '@umijs/hooks';
import { PageContainer } from '@ant-design/pro-layout';
import DateRangeSelector from '@/components/DateRangeSelector';
import { TableListPagination } from './data.d';
import { getTableData } from './service';

const defaultPaginated: TableListPagination = {
  current: 1,
  pageSize: 10,
};

const columns = [
  {
    title: '申请单号',
    dataIndex: 'name1',
  },
  {
    title: '提现金额',
    dataIndex: 'name2',
  },
  {
    title: '银行卡',
    dataIndex: 'name3',
  },
  {
    title: '附加信息',
    dataIndex: 'name4',
  },
  {
    title: '申请商家',
    dataIndex: 'name5',
  },
  {
    title: '申请时间',
    dataIndex: 'name6',
  },
  {
    title: '支付渠道|订单号|流水号',
    dataIndex: 'name7',
  },
  {
    title: '提现状态',
    dataIndex: 'name8',
  },
  {
    title: '操作',
    dataIndex: 'name9',
    render: () => {
      return (
        <div className="">
          <a href="">通过</a>
          <Divider type="vertical" />
          <a href="">拒绝</a>
        </div>
      );
    },
  },
];

const TableList: React.FC<{}> = () => {
  const [form] = Form.useForm();

  const { tableProps, search } = useFormTable(()=>{}, {
    manual: true,
    defaultPageSize: 10,
    defaultParams: [defaultPaginated],
    form,
  });
  const { submit, reset } = search;
  return (
    <PageContainer>
      <div>
        <Card>
          <Form layout="inline" form={form}>
            <Form.Item label="申请商家" name="cate">
              <Select placeholder={'全部'} style={{ width: 240 }} allowClear></Select>
            </Form.Item>
            <Form.Item label="申请时间" name="date">
              <DateRangeSelector />
            </Form.Item>
            <Form.Item label="提现状态" name="cate">
              <Select placeholder={'全部'} style={{ width: 240 }} allowClear></Select>
            </Form.Item>
            <Form.Item>
              <Button type="primary" onClick={submit}>
                查询
              </Button>
              <Button onClick={reset} style={{ marginLeft: 16 }}>
                重置
              </Button>
            </Form.Item>
          </Form>
        </Card>
        <Card style={{ marginTop: 40 }}>
          <Table
            bordered={false}
            {...tableProps}
            rowKey={'dealerInnerId'}
            columns={columns}
            pagination={{
              ...tableProps.pagination,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
          />
        </Card>
      </div>
    </PageContainer>
  );
};

export default TableList;
