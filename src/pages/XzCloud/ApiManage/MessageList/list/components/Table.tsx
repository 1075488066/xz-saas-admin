import React, { useMemo, useContext, useRef } from 'react';
import { useRequest } from 'ahooks';
import { Button, Table, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import TableWrap from '@/components/TableWrap';
import type { SelectUserInfoListItem } from '../../service';
import { frozenUserInfo, unfrozenUserInfo } from '../../service';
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
  const { run: frozenRun, loading: frozenLoading } = useRequest(frozenUserInfo, {
    manual: true,
    onSuccess: () => {
      message.success('冻结成功');
      // 刷新表格数据
      search.submit();
    },
  });

  // 解除 冻结
  const { run: unfrozenRun, loading: unfrozenLoading } = useRequest(unfrozenUserInfo, {
    manual: true,
    onSuccess: () => {
      message.success('解冻成功');
      // 刷新表格数据
      search.submit();
    },
  });

  const columns = useMemo(
    () =>
      [
        {
          title: '用户',
          width: 120,
          dataIndex: 'username',
        },
        {
          title: '登录账号',
          width: 120,
          dataIndex: 'mobileNo',
        },
        {
          title: '创建系统',
          width: 120,
          render: (text, record) => {
            return (
              <Space>
                <span style={{ color: '#15C669' }}>{record.createSysEnabledNum}</span>
                <span style={{ color: '#F24E1F' }}>{record.createSysExpireNum}</span>
              </Space>
            );
          },
        },
        {
          title: '使用系统',
          width: 120,
          render: (text, record) => {
            return (
              <Space>
                <span style={{ color: '#15C669' }}>{record.useSysEnabledNum}</span>
                <span style={{ color: '#F24E1F' }}>{record.useSysExpireNum}</span>
              </Space>
            );
          },
        },
        {
          title: '来源',
          width: 120,
          dataIndex: 'source',
        },
        {
          title: '创建人',
          width: 120,
          dataIndex: 'createUser',
        },
        {
          title: '创建时间',
          width: 120,
          dataIndex: 'createDate',
        },
        {
          title: '操作',
          width: 80,
          fixed: 'right',
          align: 'left',
          render: (text, record) => {
            return (
              <Space>
                {record.userStatus != 1 && (
                  <Popconfirm onConfirm={() => frozenRun(record.userId)} title="是否要冻结该账号？">
                    <Button type="link">冻结</Button>
                  </Popconfirm>
                )}
                {record.userStatus == 1 && (
                  <Button type="link" onClick={() => unfrozenRun(record.userId)}>
                    解冻
                  </Button>
                )}
              </Space>
            );
          },
        },
      ] as ColumnsType<SelectUserInfoListItem>,
    [frozenRun],
  );

  const columnsWidth = useMemo(() => {
    return columns.reduce((res, item) => {
      return res + (item.width as number);
    }, 0);
  }, []);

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
          loading={tableProps.loading || frozenLoading || unfrozenLoading}
          rowKey="userId"
          bordered={false}
          columns={columns}
          scroll={{ x: columnsWidth }}
          size="small"
          pagination={false}
          sticky={{
            offsetHeader: tableProps.loading || frozenLoading || unfrozenLoading ? 0 : 56,
          }}
        />
      </TableWrap>
      {/* 详情弹窗 */}
      <DetailModal ref={detailModalRef} onChange={search.submit} />
    </>
  );
};

export default EditableTable;
