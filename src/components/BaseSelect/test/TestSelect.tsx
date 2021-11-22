import React from 'react';
import { selectBrandNameAndId } from '@/services/brand';
import { SelectProps, SelectValue } from 'antd/es/select';
import BaseSelect, { BaseSelectRefProps } from '../index';

type Result = ReturnType<typeof selectBrandNameAndId>;

interface IProps<T> extends SelectProps<T> {
  labelKey?: string;
  valueKey?: 'brandOuterId' | 'brandInnerId';
  autoSelectFirst?: boolean;
  optionList?: Record<string, any>[];
}

export type TestSelectRefProps = BaseSelectRefProps<Result>;

const TestSelect = <T extends SelectValue = SelectValue>(
  {
    labelKey = 'brandName',
    valueKey = 'brandInnerId',
    autoSelectFirst,
    optionList,
    ...selectProps
  }: IProps<T>,
  ref: React.ForwardedRef<TestSelectRefProps>,
) => {
  return (
    <BaseSelect
      ref={ref}
      service={selectBrandNameAndId}
      labelKey={labelKey}
      valueKey={valueKey}
      autoSelectFirst={autoSelectFirst}
      optionList={optionList}
      {...selectProps}
    ></BaseSelect>
  );
};

const TestSelectRef = React.forwardRef(TestSelect) as <T extends SelectValue = SelectValue>(
  props: IProps<T> & {
    ref?: React.Ref<TestSelectRefProps>;
  },
) => React.ReactElement;

export default TestSelectRef;
