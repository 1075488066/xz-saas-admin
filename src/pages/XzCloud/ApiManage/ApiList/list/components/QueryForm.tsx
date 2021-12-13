import React, { useContext } from 'react';
import { Form, Input, TreeSelect } from 'antd';
import Context from './Context';
import TableQueryForm from '@/components/TableQueryForm';
import { trans } from '@/utils/tree';

const QueryForm: React.FC = () => {
  const {
    form,
    tableRes: { search },
    typelist,
    productlist,
  } = useContext(Context);
  const searchList = trans({ chilrenName: 'children', list: productlist || [] });
  return (
    <TableQueryForm search={search} onFinish={search.submit} form={form}>
      <Form.Item name="apiName" label="API查询">
        <Input placeholder="请输入API查询" />
      </Form.Item>
      <Form.Item style={{ width: 300 }} name="apiType" label="分类">
        <TreeSelect
          style={{ width: '100%' }}
          dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
          treeData={typelist}
          placeholder="请选择分类"
          treeDefaultExpandAll
        />
      </Form.Item>
      <Form.Item style={{ width: 300 }} label="适用产品">
        <Input.Group>
          <Form.Item noStyle name="product">
            <TreeSelect
              style={{ width: '100%' }}
              dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              onChange={(value, label, extra) => {
                const target: any = searchList.find((item: any) => {
                  return item.id == value;
                });
                form.setFieldsValue({
                  productAppType: target?.productType,
                  productAppId: target?.productId,
                });
              }}
              treeData={productlist}
              placeholder="适用产品"
              treeDefaultExpandAll
            />
          </Form.Item>
          <Form.Item noStyle hidden name="productAppId">
            <Input />
          </Form.Item>
          <Form.Item noStyle hidden name="productAppType">
            <Input />
          </Form.Item>
        </Input.Group>
      </Form.Item>
    </TableQueryForm>
  );
};

export default QueryForm;
