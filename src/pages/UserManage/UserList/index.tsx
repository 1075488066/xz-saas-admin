import React, { useMemo, useRef } from 'react';
import { Table, Space, Form, Popconfirm, message, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import moment from 'moment';
import { useAntdTable, useRequest } from 'ahooks';
import QueryFrom from './components/QueryForm';
import UserDetail from './components/UserDetail';
import { TableListItem, findSysAccountPage, updateSysAccountById } from '@/services/userInfo';

const TableList = () => {
  const userDetail: any = useRef();
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, refresh } = useAntdTable(findSysAccountPage, {
    defaultPageSize: 10,
    form,
  });
  // 冻结
  const handleUpdateAccout = useRequest(updateSysAccountById, {
    manual: true,
    onSuccess: () => {
      message.success('操作成功!');
      refresh();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '用户',
        dataIndex: 'nickname',
        render: (text: string, record: TableListItem) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img src={record.avatar} alt="" style={{ width: 20, height: 20, marginRight: 10 }} />
              <span>{text}</span>
            </div>
          );
        },
      },
      {
        title: '账号',
        dataIndex: 'account',
      },
      {
        title: '拥有系统数(所有权)',
        render: (_: any, record: TableListItem) => {
          return (
            <div className="">
              <span>使用中: {record.possessOpen}</span>
              <span style={{ margin: '0 8px' }}>|</span>
              <span>已打烊: {record.possessClose}</span>
            </div>
          );
        },
      },
      {
        title: '使用系统数(系统权)',
        render: (_: any, record: TableListItem) => {
          return (
            <div className="">
              <span>使用中: {record.useOpen}</span>
              <span style={{ margin: '0 8px' }}>|</span>
              <span>已打烊: {record.useClose}</span>
            </div>
          );
        },
      },
      {
        title: '抵用券',
        dataIndex: 'deductionCoupon',
      },
      {
        title: '优惠券',
        dataIndex: 'discountsCoupon',
      },
      {
        title: '来源',
        dataIndex: 'userCreateBy',
        render: (text: number) => (text === 0 ? '自主注册' : '后台添加'),
      },
      {
        title: '创建人',
        dataIndex: 'createUserName',
      },
      {
        title: '创建时间',
        dataIndex: 'createDate',
        render: (text: number) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'saasUserOuterId',
        render: (text: string, record: TableListItem) => {
          return (
            <Space size={16}>
              {/* <Link to={{ pathname: '/subProduct/detail', state: { subProductId: text } }}>
                编辑
              </Link> */}
              <Popconfirm
                title={`确定要${record.userStatus === 1 ? '解冻' : '冻结'}该用户吗?`}
                onConfirm={() => {
                  handleUpdateAccout.run({
                    saasUserOuterId: text,
                    userStatus: record.userStatus === 0 ? 1 : 0,
                  });
                }}
              >
                <a>{record.userStatus === 1 ? '解冻' : '冻结'}</a>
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
      <UserDetail ref={userDetail} onChange={refresh} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleShowUserDetail}>
            创建用户
          </Button>
        </div>
        <Table
          columns={columns}
          rowKey="saasUserOuterId"
          {...tableProps}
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
