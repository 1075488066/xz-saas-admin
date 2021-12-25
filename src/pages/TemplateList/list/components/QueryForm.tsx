import React, { useContext } from 'react';
import Context from './Context';
import TableQueryForm from '@/components/TableQueryForm';

const QueryForm: React.FC = () => {
  const {
    form,
    tableRes: { search },
  } = useContext(Context);

  return <TableQueryForm search={search} onFinish={search.submit} form={form}></TableQueryForm>;
};

export default QueryForm;
