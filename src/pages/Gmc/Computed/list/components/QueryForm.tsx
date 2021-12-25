import React, { useContext } from 'react';
import { Form, Input, Radio } from 'antd';
import Context from './Context';
import TableQueryForm from '@/components/TableQueryForm';
import BaseSelect from '@/components/BaseSelect';
import { aging } from './options';
import { saasoperationLabelCalculateTypeList } from '../../service';

const QueryForm: React.FC = () => {
  const {
    form,
    tableRes: { search },
    typelist,
  } = useContext(Context);

  return (
    <TableQueryForm search={search} onFinish={search.submit} form={form}>
      <Form.Item name="labelCalculateInfo" label="计算项查询">
        <Input placeholder="请输入计算项名称/编码" />
      </Form.Item>
      <Form.Item name="labelCalculateTypeId" label="分类">
        <BaseSelect
          allowClear
          style={{ width: 200 }}
          optionList={typelist}
          // service={saasoperationLabelCalculateTypeList}
          valueKey="labelCalculateTypeId"
          placeholder="请选择分类"
          labelKey="labelCalculateTypeName"
        />
      </Form.Item>
      <Form.Item name="realTime" label="实时性">
        <BaseSelect
          style={{ width: 200 }}
          allowClear
          optionList={aging}
          valueKey="id"
          placeholder="请选择实时性"
          labelKey="name"
        />
      </Form.Item>
    </TableQueryForm>
  );
};

export default QueryForm;
