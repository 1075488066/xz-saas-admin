import React, { useCallback, useMemo } from 'react';
import { Table, Form, Switch, message } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import {
  selectFuncDataListForTable,
  updateSysPageFuncIsTest,
  SelectFuncDataListParams,
  SelectFuncDataListRes,
} from '@/services/functionList';
import QueryFrom from './components/QueryForm';

const TableList = () => {
  const [form] = Form.useForm<SelectFuncDataListParams>();

  // 表格
  const { tableProps, search, refresh } = useAntdTable(selectFuncDataListForTable, {
    defaultPageSize: 10,
    initialData: {
      total: 0,
      list: [],
    },
    form,
  });

  // 更新是否测试
  const handleUpdateIsTest = useRequest(updateSysPageFuncIsTest, {
    manual: true,
    onSuccess: () => {
      message.success('更新成功!');
      refresh();
    },
  });

  // 设置是否测试
  const handleIsTestSwitchChange = useCallback(
    (e: boolean, pageconfigFuncId: number) => {
      handleUpdateIsTest.run({ pageconfigFuncId, isTest: e ? 1 : 0 });
    },
    [handleUpdateIsTest],
  );

  const columns: ColumnsType<SelectFuncDataListRes> = useMemo(
    () => [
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
      {
        title: '是否测试',
        dataIndex: 'isTest',
        render: (isTest: number, record: SelectFuncDataListRes) => {
          return (
            <Switch
              checked={isTest === 1}
              onChange={(e) => handleIsTestSwitchChange(e, record.pageconfigFuncId)}
            />
          );
        },
      },
    ],
    [],
  );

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
