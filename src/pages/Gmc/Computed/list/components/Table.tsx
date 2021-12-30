import React, { useMemo, useContext, useRef, useState } from 'react';
import { Button, Table, message, Popconfirm, Space, Popover } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import Context from './Context';
import type { DetailModalRefProps } from './DetailModal';
import DetailModal from './DetailModal';
import { aging } from './options';
import type {
  SaasoperationLabelCalculateListParams,
  SaasoperationLabelCalculateTypeListRes,
} from '../../service';
import { saasoperationLabelCalculateSort, saasoperationLabelCalculateDel } from '../../service';
import useRequest from '@ahooksjs/use-request';

interface IProps {}

const EditableTable: React.FC<IProps> = (props) => {
  const detailModalRef = useRef<DetailModalRefProps>(null);
  const {
    tableRes: { tableProps, search, pagination, refresh },
    typelist,
  } = useContext(Context);

  const { run: removeRun } = useRequest(saasoperationLabelCalculateDel, {
    manual: true,
    throwOnError: true,
    initialData: [],
    onSuccess: () => {
      message.success('操作成功');
      search.submit();
    },
  });

  const { run: sortRun } = useRequest(saasoperationLabelCalculateSort, {
    manual: true,
    throwOnError: true,
    initialData: [],
    onSuccess() {
      message.success('操作成功');
      refresh();
    },
  });

  const columns = useMemo(
    () =>
      [
        {
          title: '计算项名称',
          width: 80,
          ellipsis: true,
          dataIndex: 'labelCalculateName',
          render: (text, record) => text,
        },

        {
          title: '识别码',
          dataIndex: 'labelCalculateCode',
          width: 100,
          ellipsis: true,
          render: (text, record) => {
            return (
              <Popover placement="topLeft" content={<span>{text}</span>}>
                <div
                  style={{
                    width: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {text}
                </div>
              </Popover>
            );
          },
        },

        {
          title: '分类',
          dataIndex: 'labelCalculateTypeName',
          width: 60,
          align: 'center',
          ellipsis: true,
          // render: (text, record) => {
          //   return {
          //     children: <span style={{ fontSize: 15 }}>{text}</span>,
          //     props: {
          //       rowSpan: record.position == 1 ? record.length : 0,
          //     },
          //   };
          // },
        },

        {
          title: '实时性',
          dataIndex: 'realTime',
          width: 80,
          ellipsis: true,
          render: (text, record) => {
            return <div>{aging.find((item) => item.id == text)?.name}</div>;
          },
        },
        // {
        //   title: '长度',
        //   dataIndex: 'length',
        //   width: 80,
        // },
        // { title: '位置', dataIndex: 'position', width: 80 },
        {
          title: '描述',
          dataIndex: 'desc',
          width: 80,
          ellipsis: true,
          render: (text, record) => text,
        },
        {
          title: '操作',
          width: 100,
          align: 'center',
          fixed: 'right',
          render: (text, record) => {
            const { labelCalculateTypeId } = record;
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

                {record.position != 1 && (
                  <Popconfirm
                    onConfirm={async () => {
                      await sortRun({
                        id: record.labelCalculateId,
                        sortNum: record.position - 1,
                      });
                    }}
                    title="你确定要上移吗"
                  >
                    <Button type="link">上移</Button>
                  </Popconfirm>
                )}
                {record.position != record.length && (
                  <Popconfirm
                    onConfirm={async () => {
                      await sortRun({
                        id: record.labelCalculateId,
                        sortNum: record.position + 1,
                      });
                    }}
                    title="你确定要下移吗"
                  >
                    <Button type="link">下移</Button>
                  </Popconfirm>
                )}
                <Popconfirm
                  onConfirm={() => {
                    removeRun({
                      labelCalculateId: record.labelCalculateId,
                    });
                  }}
                  title="你确定要删除吗"
                >
                  <Button type="link">删除</Button>
                </Popconfirm>
              </Space>
            );
          },
        },
      ] as ColumnsType<SaasoperationLabelCalculateListParams>,
    [sortRun],
  );

  return (
    <>
      <TableWrap
        showPagination={false}
        pagination={pagination}
        refresh={refresh}
        toolbar={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              detailModalRef.current?.open();
            }}
          >
            添加
          </Button>
        }
      >
        <Table
          {...tableProps}
          loading={tableProps.loading}
          rowKey=""
          bordered={false}
          columns={columns}
          scroll={{
            x: columns.reduce((a, b) => a + Number(b.width), 0),
            y: 600,
          }}
          size="small"
          pagination={false}
          sticky={{
            offsetHeader: tableProps.loading ? 0 : 56,
          }}
        />
      </TableWrap>
      {/* 详情弹窗 */}
      <DetailModal ref={detailModalRef} onChange={refresh} />
    </>
  );
};

export default EditableTable;
