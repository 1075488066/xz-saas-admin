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
} from '@/services/applyList';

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
        title: '应用程序名称',
        dataIndex: 'mainProductAppName',
        render: (text: string, record: TableListItem) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src={record.mainProductAppIcon}
                alt=""
                style={{ width: 20, height: 20, marginRight: 10 }}
              />
              <span>{text}</span>
            </div>
          );
        },
      },
      {
        title: '应用描述',
        dataIndex: 'mainProductAppIntro',
      },
      {
        title: '所属分类',
        dataIndex: 'productAppTypeName',
      },
      {
        title: '所属产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '前置模块',
        dataIndex: 'dependentName',
      },
      {
        title: '应用路径',
        dataIndex: 'mainProductAppPath',
      },
      {
        title: '状态',
        dataIndex: 'mainProductAppStatus',
        render: (text: number) => {
          return text === 1 ? '已上线' : '暂未开放';
        },
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'mainProductAppId',
        render: (text: number) => {
          return (
            <Space size={16}>
              {/* <a>配置</a> */}
              <Link to={{ pathname: '/apply/detail', state: { mainProductAppId: text } }}>
                编辑
              </Link>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ mainProductAppId: text })}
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
          rowKey="mainProductAppId"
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
