import React, { useMemo, useEffect } from 'react';
import { Table } from 'antd';
import { StoreValue } from '../../../store';
import { useRequest } from 'ahooks';
import { findSysAuthFeaturesPagePage, deleteSysAuthFeaturesPage } from '@/services/authority';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
  hidePagination?: boolean;
}
const CurrentPageList = ({ state, dispatch, hidePagination = true }: PorpsValue) => {
  const { currentNode, currentPageList } = state;
  const pageList = useRequest(findSysAuthFeaturesPagePage, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data.records,
    onSuccess: (res) => {
      dispatch({ type: 'setCurrentPageList', value: res });
    },
  });
  const deletePage = useRequest(deleteSysAuthFeaturesPage, {
    manual: true,
    onSuccess: (res) => {
      pageList.refresh();
    },
  });
  useEffect(() => {
    if (currentNode && currentNode.authFeaturesId) {
      pageList.run({ authFeaturesId: currentNode.authFeaturesId });
    }
  }, [currentNode]);
  const columns = useMemo(() => {
    return [
      {
        title: '页面ID',
        dataIndex: 'pageId',
      },
      {
        title: '页面名称',
        dataIndex: 'pageName',
      },
      {
        title: '页面路径',
        dataIndex: 'pagePath',
      },
      {
        title: '操作',
        dataIndex: 'authFeaturesPageId',
        align: 'center',
        render: (text: any) => {
          return (
            <a
              onClick={() => {
                handleDelete(text);
              }}
            >
              移除
            </a>
          );
        },
      },
    ] as any;
  }, []);
  const handleDelete = (id: number) => {
    deletePage.run({ authFeaturesPageId: id });
  };
  const outerParams = useMemo(() => {
    if (hidePagination) {
      return {
        pagination: false,
        scroll: { y: 300 },
      };
    } else {
      return {
        scroll: { y: 500 },
      };
    }
  }, [hidePagination]);
  return (
    //@ts-ignore
    <Table
      bordered
      size="small"
      rowKey="authFeaturesPageId"
      columns={columns}
      dataSource={currentPageList}
      loading={pageList.loading}
      {...outerParams}
    ></Table>
  );
};
export default CurrentPageList;
