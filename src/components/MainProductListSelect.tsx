import React, { useImperativeHandle, useRef } from 'react';
import { Select } from 'antd';
import { SelectProps, RefSelectProps } from 'antd/es/select';
import useMainProductList from '@/hooks/useMainProductList';

/** 主产品列表select */
const MainProductListSelect: React.ForwardRefRenderFunction<RefSelectProps, SelectProps<number>> = (
  props,
  ref,
) => {
  const selectRef = useRef<RefSelectProps>(null);
  const mainProductList = useMainProductList();

  useImperativeHandle(ref, () => {
    return selectRef.current!;
  });

  return (
    <Select ref={selectRef} placeholder="全部" {...props}>
      {mainProductList.data!.map((item) => {
        return (
          <Select.Option value={item.mainProductId} key={item.mainProductId}>
            {item.mainProductName}
          </Select.Option>
        );
      })}
    </Select>
  );
};

export default React.forwardRef(MainProductListSelect);
