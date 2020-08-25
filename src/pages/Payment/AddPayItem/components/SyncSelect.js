import React, { useState, useCallback } from 'react';
import { Select, Tooltip } from 'antd';
import IconFont from '@/components/IconFont';

const { Option } = Select;

/**
 *	同步输入框
 * @param {*} param
 */
const SyncSelect = ({ handleSyncChangeValue, colType, placeholder, options }) => {
  const [syncKeyword, setSyncKeyword] = useState([]);
  const [isFocus, setIsFocus] = useState(false);
  const syncInputOnBlur = () => {
    setSyncKeyword([]);
    setIsFocus(false);
  };
  const syncInputOnChange = (e) => {
    setSyncKeyword(e);
    handleSyncChangeValue(e, colType);
  };
  const handleEditValue = () => {
    setIsFocus(true);
  };
  /**
   * 渲染下拉选择
   */
  const renderOptions = useCallback((list, id, name) => {
    return list.map((d, i) => {
      return (
        <Option value={d[id]} key={d[id]}>
          {d[name]}
        </Option>
      );
    });
  }, []);
  return (
    <>
      {isFocus ? (
        <Tooltip title={placeholder}>
          <Select
            value={syncKeyword}
            onChange={(e) => syncInputOnChange(e)}
            onSelect={syncInputOnBlur}
            onBlur={syncInputOnBlur}
            style={{ width: 80 }}
            defaultOpen
            autoFocus
            placeholder={placeholder}
          >
            {renderOptions(options, 'unitInnerId', 'nameCn')}
          </Select>
        </Tooltip>
      ) : (
        <div onClick={handleEditValue} style={{ cursor: 'pointer', minHeight: 32 }}>
          <span>{placeholder}</span>
          <IconFont style={{ marginLeft: 8 }} type="iconbrush_fill" />
        </div>
      )}
    </>
  );
};
export default SyncSelect;
