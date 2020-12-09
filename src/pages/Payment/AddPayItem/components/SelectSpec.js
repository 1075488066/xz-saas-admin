import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Select, Divider, Input, message } from 'antd';
import AddRuleName from './AddRuleName';
import { get, post } from '@/utils/request';
import { useEventTarget } from 'ahooks';
import api from '../api';
const { Option } = Select;
const { Search } = Input;

const SelectSpec = ({ onChange, value }, ref) => {
  const addRuleName = useRef();
  const [originData, setOriginData] = useState([]);
  const [valueProps, { reset }] = useEventTarget(null);
  const [ruleName, setRuleName] = useState('');
  const getSpecList = async () => {
    const api = '/saasoperation/sysPaidItemAttr/findSysPaidItemAttrList';
    const { data } = await get(api);
    setOriginData(data);
  };
  useEffect(() => {
    getSpecList();
  }, []);

  const renderOptions = useMemo(() => {
    return originData.map((d) => {
      return (
        <Option key={d.paidItemAttrId} value={d.paidItemAttrId}>
          {d.paidItemAttrName}
        </Option>
      );
    });
  }, [originData]);

  const addSpec = async (value) => {
    const list = originData.filter((d) => d.paidItemAttrName === value);
    if (list.length !== 0) {
      return message.warning('已有此规格');
    }
    if (!value) {
      return message.warning('请输入规格名');
    } else {
      addRuleName.current.open();
      setRuleName(value);
      reset();
    }
  };

  const addSpecApi = async (paidItemAttrType) => {
    const api = '/saasoperation/sysPaidItemAttr/insertSysPaidItemAttr';
    try {
      const { data } = await post(api, { paidItemAttrName: ruleName, paidItemAttrType });
      message.success('添加规格成功');
      setOriginData([...originData, { paidItemAttrName: ruleName, paidItemAttrId: data }]);
      onChange({
        key: data,
        label: ruleName,
        value: data,
      });
    } catch (err) {
      console.log(err);
    }
  };
  return (
    <>
      <Select
        style={{ width: 230 }}
        showSearch
        onSelect={(e) => {
          onChange(e);
        }}
        value={{ value: value.value }}
        labelInValue
        placeholder={'请输入/选择规格名'}
        filterOption={(input, option) =>
          option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
        }
        dropdownRender={(menu) => (
          <div>
            {menu}
            <Divider style={{ margin: '4px 0' }} />
            <div style={{ display: 'flex', flexWrap: 'nowrap', padding: 8 }}>
              <Search
                {...valueProps}
                placeholder="输入规格"
                enterButton="添加"
                size="middle"
                onSearch={addSpec}
                maxLength={20}
              />
            </div>
          </div>
        )}
      >
        {renderOptions}
      </Select>
      <AddRuleName ref={addRuleName} addSpecApi={addSpecApi} />
    </>
  );
};

export default SelectSpec;
