import React from 'react';
import { Table, Form } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import {
  selectFuncDataListForTable,
  SelectFuncDataListParams,
  SelectFuncDataListRes,
} from '@/services/functionList';
import QueryFrom from './components/QueryForm';

const columns: ColumnsType<SelectFuncDataListRes> = [
  {
    title: '功能名称',
    dataIndex: 'pageconfigFuncRecordName',
  },
  {
    title: '识别码',
    dataIndex: 'pageconfigFuncRecordWord',
  },
  {
    title: '所属页面',
    dataIndex: 'pageconfigDataRecordName',
  },
  {
    title: '所属产品',
    dataIndex: 'mainProductName',
  },
];

const TableList = () => {
  const [form] = Form.useForm<SelectFuncDataListParams>();

  // 表格
  const { tableProps, search } = useAntdTable(selectFuncDataListForTable, {
    defaultPageSize: 10,
    initialData: {
      total: 0,
      list: [],
    },
    form,
  });

  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <Table
        columns={columns}
        rowKey="pageconfigFuncRecordWord"
        {...tableProps}
        pagination={{
          ...tableProps.pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        loading={tableProps.loading}
      />
    </PageContainer>
  );
};

export default TableList;
