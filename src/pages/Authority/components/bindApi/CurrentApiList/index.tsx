import React, { useMemo, useEffect } from 'react';
import { Table } from 'antd';
import { StoreValue } from '../../../store';
import { useRequest } from 'ahooks';
import { findSysAuthFeaturesApiJoinPage, deleteSysAuthFeaturesApiJoin } from '@/services/authority';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
  hidePagination?: boolean;
}
const CurrentApiList = ({ state, dispatch, hidePagination = true }: PorpsValue) => {
  const { currentNode, currentApiList } = state;
  const apiList = useRequest(findSysAuthFeaturesApiJoinPage, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data.records,
    onSuccess: (res) => {
      dispatch({ type: 'setCurrentApiList', value: res });
    },
  });
  const deleteApi = useRequest(deleteSysAuthFeaturesApiJoin, {
    manual: true,
    onSuccess: (res) => {
      apiList.refresh();
    },
  });
  useEffect(() => {
    if (currentNode && currentNode.authFeaturesId) {
      apiList.run({ authFeaturesId: currentNode.authFeaturesId });
    }
  }, [currentNode]);
  const columns = useMemo(() => {
    return [
      {
        title: '接口ID',
        dataIndex: 'authApiId',
      },
      {
        title: '接口名称',
        dataIndex: 'authApiName',
      },
      {
        title: '接口路径',
        dataIndex: 'authApiPath',
      },
      {
        title: '操作',
        dataIndex: 'authFeaturesApiJoinId',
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
    deleteApi.run({ authFeaturesApiJoinId: id });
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
      rowKey="authApiId"
      columns={columns}
      dataSource={currentApiList}
      loading={apiList.loading}
      {...outerParams}
    ></Table>
  );
};
export default CurrentApiList;
