import React, { useState } from 'react';
import { Tooltip, Input, InputNumber } from 'antd';
import IconFont from '@/components/IconFont';
/**
 *	同步输入框
 * @param {*} param
 */
const SyncInput = ({
  handleSyncChangeValue,
  colType,
  placeholder,
  isPrice,
  maxLength = 30,
  width = 100,
  isNumber,
  precision = 2,
}) => {
  const [syncKeyword, setSyncKeyword] = useState('');
  const [isFocus, setIsFocus] = useState(false);
  const syncInputOnBlur = () => {
    setSyncKeyword('');
    setIsFocus(false);
  };
  const syncInputOnChange = (e) => {
    setSyncKeyword(e);
    handleSyncChangeValue(e, colType);
  };
  const handleEditValue = () => {
    setIsFocus(true);
  };
  return (
    <>
      {isFocus ? (
        isNumber || isPrice ? (
          <Tooltip title={placeholder}>
            <InputNumber
              autoFocus
              prefix={isPrice && '￥'}
              precision={precision}
              placeholder={placeholder}
              onChange={(e) => {
                syncInputOnChange(e);
              }}
              value={syncKeyword}
              onBlur={syncInputOnBlur}
              maxLength={maxLength}
              style={{ width }}
              min={precision === 2 ? 0 : 0.001}
              // max={999999}
            />
          </Tooltip>
        ) : (
          <Tooltip title={placeholder}>
            <Input
              autoFocus
              prefix={isPrice && '￥'}
              placeholder={placeholder}
              onChange={(e) => {
                syncInputOnChange(e.target.value);
              }}
              value={syncKeyword}
              onBlur={syncInputOnBlur}
              maxLength={maxLength}
              style={{ width }}
            />
          </Tooltip>
        )
      ) : (
        <div onClick={handleEditValue} style={{ cursor: 'pointer', minHeight: 32 }}>
          <span>{placeholder}</span>
          <IconFont style={{ marginLeft: 8 }} type="iconbrush_fill" />
        </div>
      )}
    </>
  );
};
export default SyncInput;
