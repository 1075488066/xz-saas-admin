import React, { useMemo, useContext, useRef, useState } from 'react';
import { useRequest } from 'ahooks';
import { Button, Table, message, Popconfirm, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import { MiniprogramRelease } from '../../service';
import Context from './Context';
import type { DetailModalRefProps } from './DetailModal';
import DetailModal from './DetailModal';
import moment from 'moment';

interface IProps {}

const EditableTable: React.FC<IProps> = (props) => {
  const detailModalRef = useRef<DetailModalRefProps>(null);
  const [button, setButton] = useState(null);

  const {
    tableRes: { tableProps, search, pagination, refresh },
  } = useContext(Context);
  // 冻结

  const { run: updateStatusRun, loading } = useRequest(MiniprogramRelease, {
    manual: true,
    throwOnError: true,
    onSuccess: () => {
      message.success('操作成功');
      search.submit();
    },
  });

  const columns = useMemo(
    () =>
      [
        {
          title: '类型',
          dataIndex: 'subProductWord',
          width: 80,
          ellipsis: true,
        },
        {
          title: '更新时间',
          dataIndex: 'updateDate',
          width: 80,
          ellipsis: true,
          render: (text, record) => {
            return moment(text).format('YYYY-MM-DD HH:mm:ss');
          },
        },
        {
          title: '模版ID',
          dataIndex: 'wechatTemplateId',
          width: 80,
          ellipsis: true,
        },
        {
          title: '版本号',
          dataIndex: 'wechatTemplateVer',
          width: 80,
          ellipsis: true,
        },
        {
          title: '描述',
          dataIndex: 'wechatTemplateVerIntro',
          width: 80,
          ellipsis: true,
        },
        {
          title: '操作',
          width: 80,
          render(text, record) {
            return (
              <Space size={0}>
                <Popconfirm
                  onConfirm={() => {
                    setButton(record.miniprogramTemplateId);
                    updateStatusRun({
                      subProductWord: record.subProductWord,
                    });
                  }}
                  title="是否要全量更新？"
                >
                  <Button type="link" loading={loading && button == record.miniprogramTemplateId}>
                    全量更新
                  </Button>
                </Popconfirm>
              </Space>
            );
          },
        },
      ] as ColumnsType<any>,
    [button, loading, updateStatusRun],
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
        // toolbar={
        // <Button
        //   type="primary"
        //   icon={<PlusOutlined />}
        //   onClick={() => detailModalRef.current?.open()}
        // >
        //   添加
        // </Button>
        // }
      >
        <Table
          {...tableProps}
          loading={tableProps.loading}
          rowKey="userId"
          bordered={false}
          columns={columns}
          scroll={{ x: columnsWidth, y: 600 }}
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
