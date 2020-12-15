import React from 'react';
import { Select } from 'antd';
import { SelectProps } from 'antd/es/select';
import useMainProductList from '@/hooks/useMainProductList';

/** 主产品列表select */
const MainProductListSelect: React.FC<SelectProps<number>> = () => {
  const mainProductList = useMainProductList();
  return (
    <Select placeholder="全部">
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

export default MainProductListSelect;
