import React, { useMemo, useCallback, useState, useImperativeHandle } from 'react';
import { Button, Form, Table } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { useAntdTable } from 'ahooks';
import {
  findSysPageconfigDataPageForTable,
  PageListQueryForm,
  PageListItem,
} from '@/services/pageList';
import QueryForm from './QueryForm';

export interface SelectPageRef {
  getPageInfo: () => PageListItem | undefined;
}

interface IProps {
  pageconfigDataId?: number;
  /** 主产品id */
  mainProductId: number;
  /** 子产品id */
  subProductId: number;
}

const SelectPageButton: React.ForwardRefRenderFunction<SelectPageRef, IProps> = (
  { pageconfigDataId, mainProductId, subProductId },
  ref,
) => {
  const [form] = Form.useForm<PageListQueryForm>();
  /** 当前选中的页面信息 */
  const [pageInfo, setPageInfo] = useState<PageListItem>();

  const handleSelect = useCallback((record: PageListItem) => {
    setPageInfo(record);
  }, []);

  useImperativeHandle(ref, () => {
    return {
      getPageInfo: () => pageInfo,
    };
  });

  const columns = useMemo<ColumnsType<PageListItem>>(() => {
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
        title: '使用场所',
        dataIndex: 'useSubProductNames',
      },
      {
        title: '操作',
        render: (record: PageListItem) => {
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
  }, [handleSelect, pageInfo, pageconfigDataId]);

  // 表格
  const { tableProps, search } = useAntdTable(
    (pageParams, formData) =>
      findSysPageconfigDataPageForTable(pageParams, { ...formData, mainProductId, subProductId }),
    {
      defaultParams: [{ current: 1, pageSize: 9999 }],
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
    },
  );

  return (
    <div>
      <QueryForm form={form} search={search} subProductId={subProductId} />
      <Table
        rowKey="pageconfigDataId"
        scroll={{ y: 490 }}
        columns={columns}
        {...tableProps}
        pagination={false}
      />
    </div>
  );
};

export default React.forwardRef(SelectPageButton);
