import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Select, Divider, Input, message } from 'antd';
import { get, post } from '@/utils/request';
import { useEventTarget } from 'ahooks';
import api from '../api';
const { Option } = Select;
const { Search } = Input;

const SelectSpec = ({ onChange, value }, ref) => {
  const [originData, setOriginData] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [valueProps, reset] = useEventTarget(null);
  const _init = useCallback(() => {
    getSpecList();
  }, []);
  useEffect(() => {
    _init();
  }, [_init]);
  const getSpecList = async (name = '') => {
    const data = await get(api.getSpecList, {
      attrName: name,
    });
    setOriginData(data.data);
  };
  const renderOptions = useMemo(() => {
    return originData.map((d) => {
      return (
        <Option key={d.cateAttrInnerId} value={d.cateAttrInnerId}>
          {d.attrName}
        </Option>
      );
    });
  }, [originData]);
  const handleSelect = (e) => {
    onChange(e);
  };
  const handleSearch = (e) => {
    // getSpecList(e);
  };
  const addSpec = async (value) => {
    const list = originData.filter((d) => d.attrName === value);
    if (!value) {
      return message.warning('请输入规格名');
    }
    if (list.length !== 0) {
      return message.warning('已有此规格');
    }
    setAddLoading(true);
    try {
      const result = await post(api.addSpec, { attrName: value, type: 1 });
      if (result.code === 200) {
        let id = result.data;
        setOriginData([...originData, { attrName: value, cateAttrInnerId: id, attrValueList: [] }]);
        reset();
      }
      setAddLoading(false);
    } catch (err) {
      console.log(err);
      setAddLoading(false);
    }
  };
  return (
    <>
      <Select
        style={{ width: 230 }}
        showSearch
        onSelect={handleSelect}
        onSearch={handleSearch}
        value={value}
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
                loading={addLoading}
                placeholder="输入规格"
                enterButton="添加"
                size="middle"
                onSearch={addSpec}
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

export default SelectSpec;
