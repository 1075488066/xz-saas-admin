import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import { Link } from 'umi';
import QueryFrom from './components/QueryForm';
import {
  findSysMainProductAppPage,
  deleteSysMainProductApp,
  TableListItem,
} from '@/services/numberApplyList';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search } = useAntdTable(findSysMainProductAppPage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysMainProductApp, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      search.submit();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '数字应用',
        dataIndex: 'multiProductName',
        render: (text: string, record: TableListItem) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src={record.multiProductIcon}
                alt=""
                style={{ width: 20, height: 20, marginRight: 10 }}
              />
              <span>{text}</span>
            </div>
          );
        },
      },

      {
        title: '所属分类',
        dataIndex: 'multiProductStoreType',
        render: (text: number) => (text === 0 ? '网店' : '门店'),
      },
      {
        title: '所属主产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '前置模块',
        dataIndex: 'subProductName',
      },
      {
        title: '应用描述',
        dataIndex: 'multiProductIntro',
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'multiProductId',
        render: (text: number) => {
          return (
            <Space size={16}>
              {/* <a>配置</a> */}
              <Link to={{ pathname: '/numberApply/detail', state: { multiProductId: text } }}>
                编辑
              </Link>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ multiProductId: text })}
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
          rowKey="multiProductId"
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
