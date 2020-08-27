import React from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { post, get } from '@/utils/request';
import QueryFrom from './components/QueryForm';
import { history } from 'umi';

interface PayItemTS {
  paidItemId: number;
  paidItemIcon: string;
  paidItemName: string;
  paidItemTypeName: number;
  joinItemAppName: string;
  paidItemDependentName: string;
  paidItemChooseType: number;
  mainProductName: string;
}
interface Result {
  total: number;
  list: PayItemTS[];
}

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<Result> => {
  return get('/system/sysPaidItem/findSysPaidItemPage', {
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

  const { tableProps, search } = useAntdTable(getTableData, {
    defaultPageSize: 10,
    form,
  });

  const handleDel = ({ paidItemId }: { paidItemId: number }) => {
    post('/system/sysPaidItem/deleteSysPaidItem', {
      paidItemId,
    }).then(() => {
      message.success('删除成功!');
      search.submit();
    });
  };

  const columns = [
    {
      title: '付费项名称',
      dataIndex: 'paidItemName',
      key: 'paidItemName',
    },
    {
      title: '付费项类型',
      dataIndex: 'paidItemTypeName',
      key: 'paidItemTypeName',
      render: (type: number) => {
        return type === 0 ? '类型0' : '类型1';
      },
    },
    {
      title: '关联子产品/应用',
      dataIndex: 'joinItemAppName',
      key: 'joinItemAppName',
    },
    {
      title: '前置项',
      dataIndex: 'paidItemDependentName',
      key: 'paidItemDependentName',
    },
    {
      title: '选购设置',
      dataIndex: 'paidItemChooseType',
      key: 'paidItemChooseType',
      render: (type: number) => {
        return type === 0 ? '可选' : '必选';
      },
    },
    {
      title: '所属产品',
      dataIndex: 'mainProductName',
      key: 'mainProductName',
    },
    {
      title: '操作',
      align: 'center',
      render: (item: PayItemTS) => {
        return (
          <Space size={16}>
            <a
              onClick={() => {
                console.log('item==>', item);

                history.push({
                  pathname: '/payment/addPayItem',
                  state: {
                    paidItemId: item.paidItemId,
                  },
                });
              }}
            >
              编辑
            </a>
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
      <QueryFrom form={form} search={search} />
      <Table columns={columns} rowKey="paidItemId" {...tableProps} />
    </PageContainer>
  );
};

export default PayItem;
