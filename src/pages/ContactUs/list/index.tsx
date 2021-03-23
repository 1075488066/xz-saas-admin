import React from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import { getContactList } from './services';

const List = () => {
  const tableRes = useAntdTable(getContactList, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 10,
  });

  return (
    <PageContainer>
      <Context.Provider
        value={{
          tableRes,
        }}
      >
        <Table />
      </Context.Provider>
    </PageContainer>
  );
};

export default List;
