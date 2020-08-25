import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Select, Divider, Input, message } from 'antd';
import { useEventTarget } from 'ahooks';
import { get, post } from '@/utils/request';
import api from '../api';
const { Option } = Select;
const { Search } = Input;

const SelectSku = ({ onChange, value, specId }, ref) => {
  const [originData, setOriginData] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [valueProps, reset] = useEventTarget(null);
  const getSpecValueList = useCallback(
    async (name = '') => {
      const data = await get(api.getSpecValueList, {
        attrId: specId,
      });
      setOriginData(data.data);
    },
    [specId],
  );
  useEffect(() => {
    if (specId) {
      getSpecValueList();
    }
  }, [specId, getSpecValueList]);
  const renderOptions = useMemo(() => {
    return originData.map((d) => {
      return (
        <Option key={d.attrValueId} value={d.attrValueId}>
          {d.attrValue}
        </Option>
      );
    });
  }, [originData]);
  const handleSelect = (e) => {
    onChange(e);
  };

  const addSpecValue = async (e) => {
    const list = originData.filter((d) => d.attrName === e);
    if (!e) {
      return message.warning('请输入规格名');
    }
    if (list.length !== 0) {
      return message.error('已有此规格值');
    }
    setAddLoading(true);
    try {
      const result = await post(api.addSpecValue, {
        attrValue: e,
        attrId: specId,
      });
      if (result.code === 200) {
        let id = result.data;
        setOriginData([...originData, { attrValue: e, attrValueId: id }]);
        onChange([...value, { label: e, value: id }]);
        reset();
      }
      setAddLoading(false);
    } catch (err) {
      setAddLoading(false);
    }
  };
  return (
    <>
      <Select
        disabled={!specId}
        mode="multiple"
        placeholder="(请选择规格值)"
        value={value}
        style={{ width: '100%' }}
        showSearch
        onChange={handleSelect}
        // onSearch={handleSearch}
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
