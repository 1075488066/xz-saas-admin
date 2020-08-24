import React from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { Result, Notice } from '@/services/notice';
import { post } from '@/utils/request';
import QueryFrom from './components/QueryForm';

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<Result> => {
  return post('/notice/queryPageNoticeInfoList', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then((res) => ({
    total: res.data.total,
    list: res.data.records,
  }));
};

const TableList = () => {
  const [form] = Form.useForm();

  const { tableProps, search } = useAntdTable(getTableData, {
    defaultPageSize: 10,
    form,
  });

  const handleDel = ({ sysStoresysNoticeId }: { sysStoresysNoticeId: number }) => {
    post('/notice/delNoticeInfo', {
      sysStoresysNoticeId,
    }).then(() => {
      message.success('删除成功!');
      search.submit();
    });
  };

  const columns = [
    {
      title: '子产品名称',
      dataIndex: 'sysProductId',
      key: 'sysProductId',
    },
    {
      title: '简称',
      dataIndex: 'storesysNoticeTitle',
      key: 'storesysNoticeTitle',
    },
    {
      title: '子产品描述',
      dataIndex: 'storesysNoticeType',
      key: 'storesysNoticeType',
    },
    {
      title: '所属产品',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '前置模块',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '选配设置',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '操作',
      fixed: 'right',
      render: (item: Notice) => {
        return (
          <Space size={16}>
            <a>配置</a>
            <a>编辑</a>
            <Popconfirm title="确定要删除吗?" onConfirm={() => handleDel(item)}>
              <a>删除</a>
            </Popconfirm>
          </Space>
        );
      },
    },
  ] as any;

  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <Table columns={columns} rowKey="sysStoresysNoticeId" {...tableProps} />
    </PageContainer>
  );
};

export default TableList;
