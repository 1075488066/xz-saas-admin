import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import { findList, TableListItem } from '@/services/inputVerify';
import QueryFrom from './components/QueryForm';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search } = useAntdTable(findList, {
    defaultPageSize: 10,
    form,
  });

  const columns = useMemo(() => {
    return [
      {
        title: '联系人姓名',
        dataIndex: 'contactName',
      },
      {
        title: '手机号',
        dataIndex: 'smsMobile',
      },
      {
        title: '常用邮箱',
        dataIndex: 'contactEmail',
      },
      {
        title: '商户名称',
        dataIndex: 'merchantName',
      },
      // {
      //   title: '经营地址',
      //   dataIndex: 'merchantPcdCode',
      //   render: (text: string, record: TableListItem) => {
      //     const { merchantPcdCode, companyRegAddress } = record;
      //     return merchantPcdCode ? getName(merchantPcdCode) + companyRegAddress : '';
      //   },
      // },
      {
        title: '状态',
        dataIndex: 'checkStatus',
        render: (text: number) => {
          return ['未提交', '待审核', '审核失败', '审核成功'][text];
        },
      },
      {
        title: '操作',
        align: 'center',
        dataIndex: 'merchantInfoId',
        render: (text: number, record: TableListItem) => {
          return (
            <Space size={16}>
              {record.checkStatus === 1 ? (
                <Link
                  to={{
                    pathname: '/inputVerify/detail',
                    search: `merchantInfoId=${record.merchantInfoId}`,
                  }}
                >
                  去审核
                </Link>
              ) : null}
            </Space>
          );
        },
      },
    ] as any;
  }, []);
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <Table
          {...tableProps}
          bordered
          columns={columns}
          rowKey="merchantInfoId"
          pagination={{
            ...tableProps.pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          loading={tableProps.loading}
        />
      </div>
    </PageContainer>
  );
};

export default TableList;
