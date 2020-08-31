import React, { useRef, useState, useEffect } from 'react';
import { Table, Space, Form, Popconfirm, message, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { post, get } from '@/utils/request';
import ModalAddRules from './components/ModalAddRules';

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<any> => {
  return get('/saasoperation/sysPaidItemAttr/findSysPaidItemAttrPage', {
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

  const handleDel = ({ paidItemAttrId }: { paidItemAttrId: number }) => {
    post('/saasoperation/sysPaidItemAttr/deleteSysPaidItemAttr', {
      paidItemAttrId,
    }).then(() => {
      message.success('删除成功!');
      search.submit();
    });
  };

  const columns = [
    {
      title: '编号',
      dataIndex: 'paidItemAttrId',
    },
    {
      title: '规格名称',
      dataIndex: 'paidItemAttrName',
    },
    {
      title: '规格类型',
      dataIndex: 'paidItemAttrType',
      render: (type: number) => {
        return ['多选', '自定义', '时间'][type];
      },
    },
    {
      title: '规格级别',
      dataIndex: 'paidItemAttrLevel',
      render: (type: number) => {
        return ['系统级', '自定义'][type];
      },
    },
    {
      title: '可选规格值',
      dataIndex: 'attrValues',
    },
    {
      title: '排序',
      dataIndex: 'orderBy',
    },
    {
      title: '操作',
      align: 'center',
      render: (item: any) => {
        return (
          <Space size={16}>
            <a
              onClick={() => {
                modalAddRules.current.open(item.paidItemAttrId);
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

  useEffect(() => {}, []);
  return (
    <PageContainer>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => modalAddRules.current.open()}
      >
        添加
      </Button>
      <Table columns={columns} rowKey="paidItemAttrId" {...tableProps} />
      <ModalAddRules ref={modalAddRules} search={search} />
    </PageContainer>
  );
};

export default PayItem;
