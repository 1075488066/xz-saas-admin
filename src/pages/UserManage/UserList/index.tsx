import React, { useMemo, useRef } from 'react';
import { Table, Space, Form, Popconfirm, message, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import QueryFrom from './components/QueryForm';
import UserDetail from './components/UserDetail';
import {
  findSysSubProductPage,
  deleteSysSubProduct,
  TableListItem,
} from '@/services/subProductList';

const TableList = () => {
  const userDetail: any = useRef();
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, refresh } = useAntdTable(findSysSubProductPage, {
    manual: true,
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysSubProduct, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      refresh();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '用户',
        dataIndex: 'subProductName',
        render: (text: string, record: TableListItem) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src={record.subProductIcon}
                alt=""
                style={{ width: 20, height: 20, marginRight: 10 }}
              />
              <span>{text}</span>
            </div>
          );
        },
      },
      {
        title: '账号',
        dataIndex: 'subProductAbbr',
      },
      {
        title: '拥有系统数(所有权)',
        dataIndex: 'subProductIntro',
      },
      {
        title: '使用系统数(系统权)',
        dataIndex: 'mainProductName',
      },
      {
        title: '抵用券',
        dataIndex: 'subProductDependentName',
      },
      {
        title: '优惠券',
        dataIndex: 'subProductOption',
      },
      {
        title: '来源',
        dataIndex: 'subProductOption',
      },
      {
        title: '创建人',
        dataIndex: 'subProductOption',
      },
      {
        title: '创建时间',
        dataIndex: 'subProductOption',
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'subProductId',
        render: (text: number) => {
          return (
            <Space size={16}>
              {/* <a>配置</a> */}
              <Link to={{ pathname: '/subProduct/detail', state: { subProductId: text } }}>
                编辑
              </Link>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ subProductId: text })}
              >
                <a>删除</a>
              </Popconfirm>
            </Space>
          );
        },
      },
    ] as any;
  }, []);
  const handleShowUserDetail = () => {
    userDetail.current.open();
  };
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <UserDetail ref={userDetail} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleShowUserDetail}>
            创建用户
          </Button>
        </div>
        <Table
          bordered
          columns={columns}
          rowKey="subProductId"
          {...tableProps}
          pagination={{
            ...tableProps.pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          loading={tableProps.loading || handleDel.loading}
        />
      </div>
    </PageContainer>
  );
};

export default TableList;
