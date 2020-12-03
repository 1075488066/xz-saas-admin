import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import QueryFrom from './components/QueryForm';
import {
  findSysMainProductAppTypePage,
  deleteSysMainProductAppType,
} from '@/services/classifyList';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search } = useAntdTable(findSysMainProductAppTypePage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysMainProductAppType, {
    manual: true,
    throwOnError: true,
    onSuccess: () => {
      message.success('删除成功!');
      search.submit();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '分类名称',
        dataIndex: 'productAppTypeName',
      },
      {
        title: '分类描述',
        dataIndex: 'productAppTypeIntro',
      },
      {
        title: '适用',
        dataIndex: 'productAppTypeCate',
        render: (text: number) => {
          return text === 0 ? '产品分类' : '营销玩法';
        },
      },
      // {
      //   title: '所属产品',
      //   dataIndex: 'productAppTypeName',
      // },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'productAppTypeId',
        render: (text: number) => {
          return (
            <Space size={16}>
              <Link to={{ pathname: '/classify/detail', state: { productAppTypeId: text } }}>
                编辑
              </Link>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ productAppTypeId: text })}
              >
                <a>删除</a>
              </Popconfirm>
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
          bordered
          columns={columns}
          rowKey="productAppTypeId"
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
