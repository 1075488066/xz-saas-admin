import React, { useMemo, useContext } from 'react';
import { Table } from 'antd';
import { ColumnsType } from 'antd/es/table';
import Context from './Context';
import { GetContactListRes } from '../services';

const MainTable = () => {
  const {
    tableRes: { tableProps, search },
  } = useContext(Context);
  console.log('tableProps=', tableProps);

  const columns = useMemo(
    () =>
      [
        {
          title: '姓名',
          dataIndex: 'contactUsName',
        },
        {
          title: '手机号码',
          dataIndex: 'contactUsPhone',
          render: (text) => (text > 0 ? text : ''),
        },
        {
          title: '公司名称',
          dataIndex: 'contactUsCompanyName',
        },
        {
          title: '公司职位',
          dataIndex: 'contactUsCompanyPosition',
        },
        {
          title: '经营城市',
          dataIndex: 'contactUsCity',
        },
      ] as ColumnsType<GetContactListRes>,
    [],
  );

  return (
    <Table
      {...tableProps}
      loading={tableProps.loading}
      rowKey="contactUsId"
      bordered={false}
      columns={columns}
      scroll={{ x: 900 }}
      pagination={{
        ...tableProps.pagination,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条`,
      }}
    />
  );
};

export default MainTable;
