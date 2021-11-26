import React, { useMemo, useContext, useRef } from 'react';
import { useRequest } from 'ahooks';
import { Button, Table, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import { saasoperationOpenMessageDeleteMessageTemplate } from '../../service';
import Context from './Context';
import type { DetailModalRefProps } from './DetailModal';
import DetailModal from './DetailModal';

interface IProps {}

const EditableTable: React.FC<IProps> = () => {
  const detailModalRef = useRef<DetailModalRefProps>(null);
  const {
    tableRes: { tableProps, search, pagination, refresh },
  } = useContext(Context);

  // 冻结
  const { run: deleteRun, loading: deleteLoading } = useRequest(
    saasoperationOpenMessageDeleteMessageTemplate,
    {
      manual: true,
      onSuccess: () => {
        message.success('操作成功');
        // 刷新表格数据
        search.submit();
      },
    },
  );

  const columns = useMemo(
    () =>
      [
        { title: '消息名称', dataIndex: 'msgName', width: 80 },
        { title: '消息路径', dataIndex: 'docUrl', width: 80 },
        { title: '分类', dataIndex: 'typeName', width: 80 },
        { title: 'Event事件', dataIndex: 'eventCode', width: 80 },
        { title: '适用产品', dataIndex: 'productName', width: 80, ellipsis: true },
        {
          title: '操作',
          width: 80,
          fixed: 'right',
          align: 'left',
          render: (text, record) => {
            return (
              <Space size={0}>
                <Button
                  type="link"
                  onClick={() => {
                    detailModalRef.current?.open(record);
                  }}
                >
                  编辑
                </Button>
                <Popconfirm
                  onConfirm={() => {
                    deleteRun({ openMessageTemplateId: record.openMessageTemplateId });
                  }}
                  title="是否要删除该账号？"
                >
                  <Button type="link">删除</Button>
                </Popconfirm>
              </Space>
            );
          },
        },
      ] as ColumnsType<any>,
    [deleteRun],
  );

  const columnsWidth = useMemo(() => {
    return columns.reduce((res, item) => {
      return res + (item.width as number);
    }, 0);
  }, [columns]);

  return (
    <>
      <TableWrap
        pagination={pagination}
        refresh={refresh}
        toolbar={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => detailModalRef.current?.open()}
          >
            添加
          </Button>
        }
      >
        <Table
          {...tableProps}
          loading={tableProps.loading}
          rowKey="userId"
          bordered={false}
          columns={columns}
          scroll={{ x: columnsWidth }}
          size="small"
          pagination={false}
          sticky={{
            offsetHeader: tableProps.loading ? 0 : 56,
          }}
        />
      </TableWrap>
      {/* 详情弹窗 */}
      <DetailModal ref={detailModalRef} onChange={search.submit} />
    </>
  );
};

export default EditableTable;
