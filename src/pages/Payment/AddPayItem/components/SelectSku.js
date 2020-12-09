import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Select, Divider, Input, message } from 'antd';
import { useEventTarget } from 'ahooks';
import { get, post } from '@/utils/request';
import api from '../api';
const { Option } = Select;
const { Search } = Input;

const SelectSku = ({ onChange, value, paidItemAttrId }, ref) => {
  const [originData, setOriginData] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [valueProps, reset] = useEventTarget(null);

  const renderOptions = useMemo(() => {
    return originData.map((d) => {
      return (
        <Option key={d.attrValueId} value={d.attrValueId}>
          {d.attrValue}
        </Option>
      );
    });
  }, [originData]);

  const getSpecValueList = useCallback(async () => {
    const api = '/saasoperation/sysPaidItemAttr/findSysPaidItemAttrValueList';
    const { data } = await get(api, {
      paidItemAttrId,
    });
    setOriginData(data);
  }, [paidItemAttrId]);

  const addSpecValue = async (e) => {
    const list = originData.filter((d) => d.attrValue === e);
    if (list.length !== 0) {
      return message.error('已有此规格值');
    }
    if (!e) {
      return message.warning('请输入规格名');
    }
    setAddLoading(true);
    try {
      const api = '/saasoperation/sysPaidItemAttr/insertSysPaidItemAttrValue';
      const { code, data } = await post(api, {
        attrValue: e,
        paidItemAttrId,
      });
      if (code === 200) {
        setOriginData([...originData, { attrValue: e, attrValueId: data }]);
        onChange([...value, { label: e, value: data }]);
        reset();
      }
      setAddLoading(false);
    } catch (err) {
      setAddLoading(false);
    }
  };

  useEffect(() => {
    if (paidItemAttrId) {
      getSpecValueList();
    }
  }, [paidItemAttrId, getSpecValueList]);
  return (
    <>
      <Select
        disabled={!paidItemAttrId}
        mode="multiple"
        placeholder="(请选择规格值)"
        value={value}
        style={{ width: '100%' }}
        showSearch
        onChange={(e) => onChange(e)}
        labelInValue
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
                loading={addLoading}
                placeholder="输入规格值"
                enterButton="添加"
                size="middle"
                onSearch={addSpecValue}
                onKeyDown={(e) => e.stopPropagation()}
                maxLength={10}
              />
            </div>
          </div>
        )}
      >
        {renderOptions}
      </Select>
    </>
  );
};

export default SelectSku;
