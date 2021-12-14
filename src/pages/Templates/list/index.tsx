import React from 'react';
import { Form } from 'antd';
import { useAntdTable } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import { selectGetTemplateListForTable } from '../service';

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const tableRes = useAntdTable(selectGetTemplateListForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
  });

  return (
    <Context.Provider
      value={{
        tableRes,
      }}
    >
      {/* <QueryForm /> */}
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
