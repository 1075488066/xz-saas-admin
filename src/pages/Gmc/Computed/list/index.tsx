import React from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import { saasoperationLabelCalculateList, saasoperationLabelCalculateTypeList } from '../service';
import groupBy from 'lodash/groupBy';

export interface Target {
  labelCalculateTypeId: string | number;
  labelCalculateTypeName: string;
}

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const [form] = Form.useForm<any>();
  const { data: typelist } = useRequest(
    () => {
      return saasoperationLabelCalculateTypeList() as Target[];
    },
    {
      manual: false,
      throwOnError: true,
      initialData: [],
      // onSuccess(data) {
      //   console.log(data);
      // },
    },
  );
  const tableRes = useAntdTable(
    (_, formData) => {
      return saasoperationLabelCalculateList({ ...formData });
    },
    {
      formatResult: (data) => {
        const transform = groupBy(data, 'labelCalculateTypeId');
        for (const [key, value] of Object.entries(transform)) {
          value.map((item, index, list) => {
            item.position = index + 1;
            item.length = list.length;
          });
          // console.log(key, 'key', value, 'value');
        }
        // console.log(JSON.parse(JSON.stringify(data)), 'data');
        return {
          total: data?.length,
          list: data,
        };
      },
      initialData: {
        total: 0,
        list: [],
      },
      defaultPageSize: 20,
      form,
    } as any,
  );

  return (
    <Context.Provider
      value={{
        form,
        tableRes,
        typelist,
      }}
    >
      <QueryForm />
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
