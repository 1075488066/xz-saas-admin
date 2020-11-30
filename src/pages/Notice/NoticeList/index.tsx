import React from 'react';
import { Table, Switch, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { useHistory } from 'umi';
import moment from 'moment';
import { Result, sysProductIds, storesysNoticeTypes, Notice } from '@/services/notice';
import QueryFrom from './components/QueryForm';
import { post, get } from '@/utils/request';

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<Result> => {
  return get('/saasoperation/sysStoresysNotice/queryPageNoticeInfoList', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then((res) => ({
    total: res.data.total,
    list: res.data.records,
  }));
};

const TableList = () => {
  const [form] = Form.useForm();
  const history = useHistory();

  const { tableProps, search } = useAntdTable(getTableData, {
    defaultPageSize: 10,
    form,
  });

  const handleDel = ({ sysStoresysNoticeId }: { sysStoresysNoticeId: number }) => {
    post('/saasoperation/sysStoresysNotice/delNoticeInfo', {
      sysStoresysNoticeId,
    }).then(() => {
      message.success('删除成功!');
      search.submit();
    });
  };

  const columns = [
    {
      title: '产品线',
      dataIndex: 'sysProductId',
      key: 'sysProductId',
      render: (sysProductId: number) => {
        const item = sysProductIds.find(({ value }) => {
          return value === sysProductId * 1;
        });
        return item ? item.label : '-';
      },
    },
    {
      title: '公告标题',
      dataIndex: 'storesysNoticeTitle',
      key: 'storesysNoticeTitle',
    },
    {
      title: '公告类型',
      dataIndex: 'storesysNoticeType',
      key: 'storesysNoticeType',
      render: (storesysNoticeType: number) => {
        const item = storesysNoticeTypes.find(({ value }) => {
          return value === storesysNoticeType * 1;
        });
        return item ? item.label : '-';
      },
    },
    {
      title: '查看',
      dataIndex: 'storesysPageView',
      key: 'storesysPageView',
    },
    {
      title: '是否显示',
      dataIndex: 'storesysIsShow',
      key: 'storesysIsShow',
      render: (storesysIsShow: number) => {
        return <Switch checked={storesysIsShow === 1} />;
      },
    },
    {
      title: '发布人',
      dataIndex: 'openUser',
      key: 'openUser',
    },
    {
      title: '发布时间',
      dataIndex: 'createDate',
      key: 'createDate',
      render: (createDate: any) => {
        return createDate ? moment(createDate).format('YYYY-MM-DD HH:mm:ss') : '-';
      },
    },
    {
      title: '操作',
      fixed: 'right',
      render: (item: Notice) => {
        return (
          <span>
            <a
              style={{ marginRight: 16 }}
              onClick={() =>
                history.push(`/notice/detail?sysStoresysNoticeId=${item.sysStoresysNoticeId}`)
              }
            >
              查看
            </a>
            <a
              style={{ marginRight: 16 }}
              onClick={() =>
                history.push(`/notice/detail?sysStoresysNoticeId=${item.sysStoresysNoticeId}`)
              }
            >
              编辑
            </a>
            <Popconfirm title="确定要删除此二维码吗?" onConfirm={() => handleDel(item)}>
              <a>删除</a>
            </Popconfirm>
          </span>
        );
      },
    },
  ] as any;

  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <Table columns={columns} rowKey="sysStoresysNoticeId" {...tableProps} />
    </PageContainer>
  );
};

export default TableList;
