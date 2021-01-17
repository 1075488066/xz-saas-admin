import React, { useMemo, useCallback } from 'react';
import { Table, Form, message, Switch } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { PageContainer } from '@ant-design/pro-layout';
import moment from 'moment';
import { useAntdTable, useRequest } from 'ahooks';
import {
  findSysPageconfigDataPageForTable,
  updatePageStatus,
  updateSysPageDataIsTest,
  PageListQueryForm,
  PageListItem,
} from '@/services/pageList';
import QueryFrom from './components/QueryForm';

const TableList = () => {
  const [form] = Form.useForm<PageListQueryForm>();
  // 表格
  const { tableProps, search, refresh } = useAntdTable(findSysPageconfigDataPageForTable, {
    defaultPageSize: 10,
    initialData: {
      total: 0,
      list: [],
    },
    form,
  });

  // 更新是否测试
  const handleUpdateIsTest = useRequest(updateSysPageDataIsTest, {
    manual: true,
    onSuccess: () => {
      message.success('更新成功!');
      refresh();
    },
  });

  // 设置是否测试
  const handleIsTestSwitchChange = useCallback(
    (e: boolean, pageconfigDataId: number) => {
      handleUpdateIsTest.run({ pageconfigDataId, isTest: e ? 1 : 0 });
    },
    [handleUpdateIsTest],
  );

  // 更新状态
  const handleUpdatePage = useRequest(updatePageStatus, {
    manual: true,
    onSuccess: () => {
      message.success('更新成功!');
      refresh();
    },
  });

  // 设置白名单
  const handleSwitchChange = useCallback(
    (e: boolean, pageconfigDataId: number) => {
      handleUpdatePage.run({ pageconfigDataId, inWritelist: e ? 1 : 0 });
    },
    [handleUpdatePage],
  );

  const columns = useMemo<ColumnsType<PageListItem>>(() => {
    return [
      {
        title: '页面名称',
        dataIndex: 'pageconfigDataName',
      },
      {
        title: '识别码',
        dataIndex: 'pageconfigDataWord',
      },
      {
        title: '页面路径',
        dataIndex: 'pageconfigPath',
      },
      {
        title: '所属产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '使用场所',
        dataIndex: 'useSubProductNames',
      },
      {
        title: '是否测试',
        dataIndex: 'isTest',
        render: (isTest: number, record: PageListItem) => {
          return (
            <Switch
              checked={isTest === 1}
              onChange={(e) => handleIsTestSwitchChange(e, record.pageconfigDataId)}
            />
          );
        },
      },
      {
        title: '是否白名单',
        dataIndex: 'inWritelist',
        render: (inWritelist: number, record: PageListItem) => {
          return (
            <Switch
              checked={inWritelist === 1}
              onChange={(e) => handleSwitchChange(e, record.pageconfigDataId)}
            />
          );
        },
      },
      {
        title: '创建时间',
        dataIndex: 'createDate',
        render: (text: number) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '更新时间',
        dataIndex: 'updateDate',
        render: (text: number) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
      },
    ];
  }, [handleSwitchChange]);

  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <Table
        columns={columns}
        rowKey="pageconfigDataId"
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
