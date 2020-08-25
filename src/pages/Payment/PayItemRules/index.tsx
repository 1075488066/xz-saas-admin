import React, { useRef } from 'react';
import { Table, Space, Form, Popconfirm, message, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { Result, Notice } from '@/services/notice';
import { post } from '@/utils/request';
import ModalAddRules from './components/ModalAddRules';

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<Result> => {
  return post('/notice/queryPageNoticeInfoList', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then((res) => ({
    total: res.data.total,
    list: res.data.records,
  }));
};

const PayItem = () => {
  const [form] = Form.useForm();
  const modalAddRules: any = useRef();
  const { tableProps, search } = useAntdTable(getTableData, {
    defaultPageSize: 10,
    form,
  });

  const handleDel = ({ sysStoresysNoticeId }: { sysStoresysNoticeId: number }) => {
    post('/notice/delNoticeInfo', {
      sysStoresysNoticeId,
    }).then(() => {
      message.success('删除成功!');
      search.submit();
    });
  };
  const editRules = (record: any) => {
    modalAddRules.current.open(record);
  };
  const columns = [
    {
      title: '编号',
      dataIndex: 'sysProductId',
      key: 'sysProductId',
    },
    {
      title: '规格名称',
      dataIndex: 'storesysNoticeTitle',
      key: 'storesysNoticeTitle',
    },
    {
      title: '规格类型',
      dataIndex: 'storesysNoticeType',
      key: 'storesysNoticeType',
    },
    {
      title: '规格级别',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '可选规格值',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '排序',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '操作',
      align: 'center',
      render: (item: Notice) => {
        return (
          <Space size={16}>
            <a onClick={() => editRules(item)}>编辑</a>
            <Popconfirm title="确定要删除吗?" onConfirm={() => handleDel(item)}>
              <a>删除</a>
            </Popconfirm>
          </Space>
        );
      },
    },
  ] as any;

  return (
    <PageContainer>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => modalAddRules.current.open({})}
      >
        添加
      </Button>
      <Table columns={columns} rowKey="sysStoresysNoticeId" {...tableProps} />
      <ModalAddRules ref={modalAddRules} />
    </PageContainer>
  );
};

export default PayItem;
