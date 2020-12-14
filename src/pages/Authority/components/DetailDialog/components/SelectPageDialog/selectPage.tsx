import React, { useMemo, useCallback, useState, useImperativeHandle } from 'react';
import { Button, Form, Table } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { useAntdTable } from 'ahooks';
import {
  findSysPageconfigDataPageForTable,
  FindSysPageconfigDataPageParams,
  FindSysPageconfigDataPageRes,
} from '@/services/pageList';
import QueryForm from './QueryForm';

export interface SelectPageRef {
  getPageInfo: () => FindSysPageconfigDataPageRes | undefined;
}

interface IProps {
  pageconfigDataId?: number;
}

const SelectPageButton: React.ForwardRefRenderFunction<SelectPageRef, IProps> = (
  { pageconfigDataId },
  ref,
) => {
  const [form] = Form.useForm<FindSysPageconfigDataPageParams>();
  /** 当前选中的页面信息 */
  const [pageInfo, setPageInfo] = useState<FindSysPageconfigDataPageRes>();

  const handleSelect = useCallback((record: FindSysPageconfigDataPageRes) => {
    setPageInfo(record);
  }, []);

  useImperativeHandle(ref, () => {
    return {
      getPageInfo: () => pageInfo,
    };
  });

  const columns = useMemo<ColumnsType<FindSysPageconfigDataPageRes>>(() => {
    return [
      {
        title: '页面名称',
        dataIndex: 'pageconfigDataName',
      },
      {
        title: '识别码',
        dataIndex: 'pageconfigDataWord',
      },
      {
        title: '页面路径',
        dataIndex: 'pageconfigPath',
      },
      {
        title: '操作',
        render: (record: FindSysPageconfigDataPageRes) => {
          if (pageInfo) {
            if (pageInfo.pageconfigDataId === record.pageconfigDataId) {
              return '已选择';
            }
          } else if (pageconfigDataId) {
            if (pageconfigDataId === record.pageconfigDataId) {
              return '已选择';
            }
          }
          return (
            <Button type="primary" onClick={() => handleSelect(record)}>
              选择
            </Button>
          );
        },
      },
    ];
  }, [pageInfo]);

  // 表格
  const { tableProps, search } = useAntdTable(findSysPageconfigDataPageForTable, {
    defaultPageSize: 9999,
    form,
    initialData: {
      total: 0,
      list: [],
    },
    onSuccess: (data) => {
      if (!pageInfo && pageconfigDataId) {
        data.list.forEach((item: any) => {
          if (item.pageconfigDataId === pageconfigDataId) {
            setPageInfo(item);
          }
        });
      }
    },
  });

  return (
    <div>
      <QueryForm form={form} search={search} />
      <Table rowKey="pageconfigDataId" columns={columns} {...tableProps} />
    </div>
  );
};

export default React.forwardRef(SelectPageButton);
