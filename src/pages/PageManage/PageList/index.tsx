import React, { useMemo, useRef } from 'react';
import { Table, Space, Form, Popconfirm, message, Button, Switch } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import moment from 'moment';
import { useAntdTable, useRequest } from 'ahooks';
import QueryFrom from './components/QueryForm';
import PageDetail from './components/PageDetail';
import {
  TableListItem,
  findSysFrontPagePage,
  deletePage,
  updatePageStatus,
} from '@/services/pageList';

const TableList = () => {
  const pageDetail: any = useRef();
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, refresh } = useAntdTable(findSysFrontPagePage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDeletePage = useRequest(deletePage, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      refresh();
    },
  });

  // 更新状态
  const handleUpdatePage = useRequest(updatePageStatus, {
    manual: true,
    onSuccess: () => {
      message.success('更新成功!');
      refresh();
    },
  });

  const columns = useMemo(() => {
    return [
      {
        title: '页面名称',
        dataIndex: 'pageName',
      },
      {
        title: '页面路径',
        dataIndex: 'pagePath',
      },
      {
        title: '所属产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '是否白名单',
        dataIndex: 'inWhiteList',
        render: (text: number, record: any) => {
          return (
            <Switch
              checked={text === 1}
              onChange={(e) => {
                handleSwitchChange(e, record.pageId);
              }}
            />
          );
        },
      },
      {
        title: '操作人',
        dataIndex: 'operUserName',
      },
      {
        title: '更新时间',
        dataIndex: 'updateDate',
        render: (text: number) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'pageId',
        render: (text: number, record: TableListItem) => {
          return (
            <Space size={16}>
              <a
                onClick={() => {
                  handleShowPageDetail(record);
                }}
              >
                编辑
              </a>
              <Popconfirm
                title={`确定要删除该页面吗?`}
                onConfirm={() => {
                  handleDeletePage.run({ pageId: text });
                }}
              >
                <a>删除</a>
              </Popconfirm>
            </Space>
          );
        },
      },
    ] as any;
  }, []);
  // 设置白名单
  const handleSwitchChange = (e: boolean, pageId: number) => {
    handleUpdatePage.run({ pageId: pageId, inWhiteList: e ? 1 : 0 });
  };
  const handleShowPageDetail = (record?: TableListItem) => {
    pageDetail.current.open(record);
  };
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <PageDetail ref={pageDetail} onChange={refresh} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              handleShowPageDetail();
            }}
          >
            创建页面
          </Button>
        </div>
        <Table
          columns={columns}
          rowKey="pageId"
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
