import React, { useMemo, useContext, useRef } from 'react';
import { useRequest } from 'ahooks';
import { Button, Table, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import { innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatus } from '../../service';
import Context from './Context';
import moment from 'moment';
import { status } from './options ';
// import type { DetailModalRefProps } from './DetailModal';
// import DetailModal from './DetailModal';

interface IProps {}

const EditableTable: React.FC<IProps> = () => {
  // const detailModalRef = useRef<DetailModalRefProps>(null);
  const {
    tableRes: { tableProps, search, pagination, refresh },
  } = useContext(Context);

  const {
    run: innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusRun,
    loading: innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusLoading,
    data: innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusData,
  } = useRequest(innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatus, {
    manual: true,
    throwOnError: true,
    initialData: [],
    onSuccess: () => {
      message.success('操作成功');
      refresh();
    },
  });

  const columns = useMemo(
    () =>
      [
        { title: '申请账号', dataIndex: 'phone', width: 80, ellipsis: true },
        { title: '应用ID ', dataIndex: 'applicationId', width: 80, ellipsis: true },
        { title: '应用名称', dataIndex: 'applicationName', width: 80, ellipsis: true },
        {
          title: '创建时间',
          dataIndex: 'createTime',
          width: 80,
          ellipsis: true,
          render(text, record, index) {
            const result = text ? moment(text).format('YYYY-MM-DD HH:mm:ss') : '-';
            return result;
          },
        },
        {
          title: '申请状态',
          dataIndex: 'status',
          width: 80,
          ellipsis: true,
          render(text, record, index) {
            return status.find((item) => item.id == text)?.name;
          },
        },
        {
          title: '操作',
          width: 80,
          dataIndex: 'status',
          fixed: 'right',
          align: 'left',
          render: (text, record) => {
            return (
              <Space size={0}>
                {/* <Button
                  type="link"
                  onClick={() => {
                    detailModalRef.current?.open(record);
                  }}
                >
                  编辑
                </Button> */}
                {text == 2 && (
                  <>
                    <Popconfirm
                      onConfirm={() => {
                        innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusRun({
                          status: 2,
                          applicationId: record.applicationId,
                          userId: record.useId,
                        });
                      }}
                      title="是否要审核通过？"
                    >
                      <Button type="link">审核通过</Button>
                    </Popconfirm>
                    <Popconfirm
                      onConfirm={() => {
                        innerSaasoperationLabelCalculateTypeApplicationCheckApplyStatusRun({
                          status: 3,
                          applicationId: record.applicationId,
                          userId: record.useId,
                        });
                      }}
                      title="是否要审核拒绝？"
                    >
                      <Button type="link">审核拒绝</Button>
                    </Popconfirm>
                  </>
                )}
              </Space>
            );
          },
        },
      ] as ColumnsType<any>,
    [],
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
          <></>
          // <Button
          //   type="primary"
          //   icon={<PlusOutlined />}
          //   onClick={() => detailModalRef.current?.open()}
          // >
          //   添加
          // </Button>
        }
      >
        <Table
          {...tableProps}
          loading={tableProps.loading}
          rowKey="applicationId"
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
      {/* <DetailModal ref={detailModalRef} onChange={search.submit} /> */}
    </>
  );
};

export default EditableTable;
