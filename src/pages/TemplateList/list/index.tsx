import React, { useMemo } from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import type {} from '../service';
import { saasoperationOpenApiInfoFindApiInfoForTable } from '../service';
import {} from '../service';
import { bfs } from '@/utils/tree';
import { useLocation } from 'umi';

interface IProps {}
const PriceArea: React.FC<IProps> = () => {
  const $location = useLocation() as any;
  const value = $location?.query?.apiType && Number($location?.query?.apiType);
  const [form] = Form.useForm<any>();
  const tableRes = useAntdTable(saasoperationOpenApiInfoFindApiInfoForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
    defaultParams: [
      {
        pageSize: 20,
        current: 1,
      },
      {
        apiType: value,
      },
    ],
    form,
  });

  return (
    <Context.Provider
      value={{
        form,
        tableRes,
      }}
    >
      {/* <QueryForm /> */}
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
