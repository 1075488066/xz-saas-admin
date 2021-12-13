import React, { useMemo, useContext, useRef } from 'react';
import { useRequest } from 'ahooks';
import { Button, Table, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import { saasoperationOpenMessageTypeMove } from '../../service';
import Context from './Context';
import type { DetailModalRefProps } from './DetailModal';
import DetailModal from './DetailModal';
import { saasoperationOpenMessageTypeDel } from '../../../service';
import { bfs } from '@/utils/tree';
import { history } from 'umi';

interface IProps {}

const EditableTable: React.FC<IProps> = (props) => {
  const detailModalRef = useRef<DetailModalRefProps>(null);
  const {
    tableRes: { tableProps, search, pagination, refresh },
  } = useContext(Context);

  const { run: deleteRun, loading: deleteLoading } = useRequest(saasoperationOpenMessageTypeDel, {
    manual: true,
    onSuccess: () => {
      message.success('操作成功');
      // 刷新表格数据
      search.submit();
    },
  });

  const { run: moeveRun, loading: moveLoading } = useRequest(saasoperationOpenMessageTypeMove, {
    manual: true,
    onSuccess: () => {
      message.success('操作成功');
      // 刷新表格数据
      search.submit();
    },
  });

  const columns = useMemo(
    () =>
      [
        { title: 'API分类名称', dataIndex: 'messageTypeName', width: 80 },
        {
          title: '消息数',
          dataIndex: 'messageCount',
          width: 80,
          render: (text, record) => {
            return (
              <a
                onClick={() =>
                  history.push(
                    `/xzCloud/apiManage/messageList/list?msgType=${record.messageTypeId}`,
                  )
                }
              >
                {text}
              </a>
            );
          },
        },
        {
          title: 'API数',
          dataIndex: 'apiCount',
          width: 80,
          render: (text, record) => {
            return (
              <a
                onClick={() =>
                  history.push(`/xzCloud/apiManage/apiList/list?apiType=${record.messageTypeId}`)
                }
              >
                {text}
              </a>
            );
          },
        },
        // { title: '层级', dataIndex: 'deep', width: 80 },
        // { title: '位置', dataIndex: 'position', width: 80 },
        // { title: '长度', dataIndex: 'length', width: 80 },
        {
          title: '操作',
          width: 80,
          fixed: 'right',
          align: 'left',
          render: (text, record) => {
            return (
              <Space size={0}>
                {record.deep != 2 && (
                  <Button
                    type="link"
                    onClick={() => {
                      detailModalRef.current?.open(record, 'add');
                    }}
                  >
                    新增{(record.deep || 1) + 1}级分类
                  </Button>
                )}
                <Popconfirm
                  onConfirm={() => {
                    deleteRun({ messageTypeId: record.messageTypeId });
                  }}
                  title="是否要删除？"
                >
                  <Button type="link">删除</Button>
                </Popconfirm>
                {record.position != 1 && (
                  <Popconfirm
                    onConfirm={() => {
                      moeveRun({
                        messageTypeId: record.messageTypeId,
                        type: 0,
                      });
                    }}
                    title="要上移吗？"
                  >
                    <Button type="link">上移</Button>
                  </Popconfirm>
                )}
                {record.position != record.length && (
                  <Popconfirm
                    onConfirm={() => {
                      moeveRun({
                        messageTypeId: record.messageTypeId,
                        type: 1,
                      });
                    }}
                    title="要下移吗？"
                  >
                    <Button type="link">下移</Button>
                  </Popconfirm>
                )}
                <Button
                  type="link"
                  onClick={() => {
                    detailModalRef.current?.open(record, 'edit');
                  }}
                >
                  编辑
                </Button>
              </Space>
            );
          },
        },
      ] as ColumnsType<any>,
    [deleteRun, moeveRun],
  );

  const columnsWidth = useMemo(() => {
    return columns.reduce((res, item) => {
      return res + (item.width as number);
    }, 0);
  }, [columns]);

  bfs({
    list: tableProps.dataSource,
    chilrenName: 'dtoList',
    selfId: 'messageTypeId',
    parentId: 'messageTypeParentId',
    transform: {
      title: 'messageTypeName',
      value: 'messageTypeId',
      children: 'dtoList',
      key: 'messageTypeId',
    },
  });
  console.log(tableProps.dataSource, 'tableProps.dataSource');
  return (
    <>
      <TableWrap
        pagination={pagination}
        refresh={refresh}
        toolbar={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => detailModalRef.current?.open(null, 'add')}
          >
            添加
          </Button>
        }
      >
        <Table
          {...tableProps}
          loading={tableProps.loading}
          rowKey="messageTypeId"
          bordered={false}
          columns={columns}
          expandable={{
            childrenColumnName: 'dtoList',
          }}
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
