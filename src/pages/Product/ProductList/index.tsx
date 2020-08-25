import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import QueryFrom from './components/QueryForm';
import {
  findSysMainProductPage,
  deleteSysMainProduct,
  TableListItem,
} from '@/services/productList';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search } = useAntdTable(findSysMainProductPage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysMainProduct, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      search.submit();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '产品名称',
        dataIndex: 'mainProductName',
        render: (text: string, record: TableListItem) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src={record.mainProductIcon}
                alt=""
                style={{ width: 20, height: 20, marginRight: 10 }}
              />
              <span>{text}</span>
            </div>
          );
        },
      },
      {
        title: '产品描述',
        dataIndex: 'mainProductIntro',
      },
      {
        title: '分类',
        dataIndex: 'productAppTypeName',
      },
      {
        title: '标记词',
        dataIndex: 'mainProductWord',
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'mainProductId',
        render: (text: number) => {
          return (
            <Space size={16}>
              {/* <a>配置</a> */}
              <Link to={{ pathname: '/product/detail', state: { mainProductId: text } }}>编辑</Link>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ mainProductId: text })}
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
          rowKey="mainProductId"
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
