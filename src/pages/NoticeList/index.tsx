import React from 'react';
import { Table, Switch } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import QueryFrom from './components/QueryForm';

const TableList: React.FC = () => {
  const dataSource = [
    {
      key: '1',
      a1: '智慧零售saas',
      a2: '【重要】系统升级通知',
      a3: '系统公告',
      a4: 1000,
      a5: 1,
      a6: '象征-ethan',
      a7: '2017-03-22 11:05',
    },
  ];

  const columns = [
    {
      title: '产品线',
      dataIndex: 'a1',
      key: 'a1',
    },
    {
      title: '公告标题',
      dataIndex: 'a2',
      key: 'a2',
    },
    {
      title: '公告类型',
      dataIndex: 'a3',
      key: 'a3',
    },
    {
      title: '查看',
      dataIndex: 'a4',
      key: 'a4',
    },
    {
      title: '是否显示',
      dataIndex: 'a5',
      key: 'a5',
      render: (val: Number) => {
        return <Switch checked={val === 1} />;
      },
    },
    {
      title: '发布人',
      dataIndex: 'a6',
      key: 'a6',
    },
    {
      title: '发布时间',
      dataIndex: 'a7',
      key: 'a7',
    },
    {
      title: '操作',
      fixed: true,
      render: () => {
        return (
          <span>
            <a style={{ marginRight: 16 }}>查看</a>
            <a style={{ marginRight: 16 }}>编辑</a>
            <a>删除</a>
          </span>
        );
      },
    },
  ];

  return (
    <PageContainer>
      <QueryFrom />
      <Table dataSource={dataSource} columns={columns} />
    </PageContainer>
  );
};

export default TableList;
