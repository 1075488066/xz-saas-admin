import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import QueryFrom from './components/QueryForm';
import {
  findSysSubProductPage,
  deleteSysSubProduct,
  TableListItem,
} from '@/services/subProductList';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search } = useAntdTable(findSysSubProductPage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysSubProduct, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      search.submit();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '子产品名称',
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
        title: '简称',
        dataIndex: 'subProductAbbr',
      },
      {
        title: '子产品描述',
        dataIndex: 'subProductIntro',
      },
      {
        title: '所属产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '前置模块',
        dataIndex: 'subProductDependentName',
      },
      {
        title: '选配设置',
        dataIndex: 'subProductOption',
        render: (text: number) => {
          return text === 1 ? '必选' : '可选';
        },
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
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <div style={{ background: '#ffffff', padding: 16 }}>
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
