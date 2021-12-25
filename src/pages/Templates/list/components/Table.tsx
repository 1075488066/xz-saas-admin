import React, { useMemo, useContext } from 'react';
import { Button, Table, Space, message, Divider, Tag, Popconfirm } from 'antd';
import { useRequest } from 'ahooks';
import type { ColumnsType } from 'antd/es/table';
import moment from 'moment';
import TableWrap from '@/components/TableWrap';
import type { DraftListItem } from '../../service';
import { addtoTemplate, updateMiniprogramTemplate } from '../../service';
import Context from './Context';
import { deleteTemplate, selectTemplateList } from '../../service';

interface IProps {}

const EditableTable: React.FC<IProps> = () => {
  const {
    tableRes: { tableProps, search, pagination, refresh },
  } = useContext(Context);

  // 查询当前小程序的模版
  const { data: miniprogramTemplateList, refresh: miniprogramTemplateListRefresh } = useRequest(
    () =>
      selectTemplateList({
        currentPage: 1,
        pageSize: 9999,
      }),
    {
      initialData: [],
      formatResult: (data) => data.records || [],
    },
  );

  // 更新第三方小程序模板
  const { run: updateMiniprogramTemplateRun, loading: updateMiniprogramTemplateLoading } =
    useRequest(updateMiniprogramTemplate, {
      manual: true,
      onSuccess: () => {
        message.success('设置成功');
        search.submit();
        miniprogramTemplateListRefresh();
      },
    });

  // 删除小程序的模版
  const { run: deleteRun, loading: deleteLoading } = useRequest(deleteTemplate, {
    manual: true,
    initialData: [],
    onSuccess: () => {
      search.submit();
    },
  });

  const columns = useMemo(
    () =>
      [
        {
          title: '版本号',
          width: 80,
          dataIndex: 'user_version',
        },
        {
          title: '描述',
          width: 140,
          ellipsis: true,
          dataIndex: 'user_desc',
        },
        {
          title: '模版id',
          width: 80,
          dataIndex: 'template_id',
        },
        {
          title: '最近提交时间',
          width: 120,
          dataIndex: 'create_time',
          render: (text) => {
            return moment(text * 1000).format('YYYY-MM-DD HH:mm:ss');
          },
        },
        {
          title: '状态',
          width: 80,
          ellipsis: true,
          dataIndex: 'user_desc',
          render: (text, record) => {
            const isUse = miniprogramTemplateList!.find(
              (it) => it.wechatTemplateId == record.template_id,
            );
            if (isUse) return <Tag color="success">使用中</Tag>;
          },
        },
        {
          title: '操作',
          width: 160,
          fixed: 'right',
          align: 'right',
          render: (text, record) => {
            const { __noPopconfirm__ } = window as any;
            const isUse = miniprogramTemplateList!.find(
              (it) => it.wechatTemplateId == record.template_id,
            );
            return (
              <Space size={0} split={<Divider type="vertical" />}>
                {!isUse && (
                  <Popconfirm
                    title="你确定要使用吗"
                    onConfirm={async () => {
                      updateMiniprogramTemplateRun({
                        miniprogramTemplateId: 2,
                        wechatTemplateId: record.template_id,
                        wechatTemplateVer: record.user_version,
                        wechatTemplateVerIntro: record.user_desc,
                        subProductWord: 'MALL',
                      });
                    }}
                  >
                    <Button size="small" type="link">
                      使用
                    </Button>
                  </Popconfirm>
                )}
                {!isUse && !__noPopconfirm__ && (
                  <Popconfirm
                    title="确定要删除吗?"
                    onConfirm={() =>
                      deleteRun({
                        data: {
                          templateID: record.template_id,
                        },
                      })
                    }
                  >
                    <Button size="small" type="link">
                      删除
                    </Button>
                  </Popconfirm>
                )}
                {!isUse && __noPopconfirm__ && (
                  <Popconfirm
                    title="确定要删除吗?"
                    onConfirm={() =>
                      deleteRun({
                        data: {
                          templateID: record.template_id,
                        },
                      })
                    }
                  >
                    <Button size="small" type="link">
                      删除
                    </Button>
                  </Popconfirm>
                )}
              </Space>
            );
          },
        },
      ] as ColumnsType<DraftListItem>,
    [deleteRun, miniprogramTemplateList, updateMiniprogramTemplateRun],
  );

  const columnsWidth = useMemo(() => {
    return columns.reduce((res, item) => {
      return res + (item.width as number);
    }, 0);
  }, [columns]);

  return (
    <TableWrap
      pagination={pagination}
      refresh={() => {
        refresh();
        miniprogramTemplateListRefresh();
      }}
      showPagination={false}
    >
      <Table
        {...tableProps}
        loading={tableProps.loading || updateMiniprogramTemplateLoading || deleteLoading}
        rowKey="template_id"
        bordered={false}
        columns={columns}
        scroll={{ x: columnsWidth, y: 500 }}
        size="small"
        pagination={false}
        // sticky={{
        //   offsetHeader: tableProps.loading ? 0 : 48,
        // }}
      />
    </TableWrap>
  );
};

export default EditableTable;
