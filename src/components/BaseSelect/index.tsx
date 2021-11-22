import React, {
  useRef,
  useImperativeHandle,
  useMemo,
  useEffect,
  useCallback,
  useState,
} from 'react';
import { useRequest } from 'ahooks';
import { Select } from 'antd';
import type { SelectProps, RefSelectProps, SelectValue } from 'antd/es/select';
import type { ServiceRes } from '@/utils/request';
import useSelectGroup from './hooks/useSelectGroup';

export type { ServiceRes };

const { Option } = Select;
const noop: (...args: any[]) => any = () => {};

export interface BaseSelectIProps<
  T,
  R extends ServiceRes = ServiceRes,
  P extends any[] = any,
  O extends Record<string, any>[] = any,
> extends SelectProps<T> {
  /** 调用接口的方法 */
  service?: (...args: P) => R;
  /** 接口参数 */
  serviceArgs?: P;
  /** 是否手动调用 */
  manual?: boolean;
  /** 下拉选项的值 */
  optionList?: O;
  /** 过滤掉一些数据 */
  optionListFilter?: (option: Record<string, any>) => boolean;
  /** 显示字段 */
  labelKey?: string;
  /** 值字段 */
  valueKey?: string;
  /** 自动选中第一个选项 */
  autoSelectFirst?: boolean;
}

export interface BaseSelectRefProps<R extends ServiceRes = ServiceRes, P extends any[] = any>
  extends RefSelectProps {
  run: (...args: P) => Promise<R>;
  refresh: () => void;
  reset: () => void;
}

// Select默认Props
const defaultSelectProps = {
  placeholder: '全部',
  allowClear: true,
};

const BaseSelect = <
  T extends SelectValue = SelectValue,
  R extends ServiceRes = ServiceRes,
  P extends any[] = any,
  O extends Record<string, any>[] = any,
>(
  props: BaseSelectIProps<T, R, P, O>,
  ref: React.ForwardedRef<BaseSelectRefProps<R, P>>,
) => {
  const {
    service = noop,
    serviceArgs = [] as any,
    manual = false,
    optionList: propOptionList,
    optionListFilter = () => true,
    labelKey = 'label',
    valueKey = 'value',
    autoSelectFirst,
    ...selectProps
  } = props;

  const [loading, setLoading] = useState(!propOptionList && !manual);
  const [innerOptionList, _setInnerOptionList] = useState<any[]>([]);
  // antd Select 实例
  const selectRef = useRef<BaseSelectRefProps<R, P>>(null);
  // 记录是否第一次调用selectFirstOption
  const isFirstCallSuccessRef = useRef<boolean>(true);

  // 处理autoSelectFirst
  const selectFirstOption = useCallback(
    (data: any[]) => {
      if (!isFirstCallSuccessRef.current) return;
      isFirstCallSuccessRef.current = false;

      // 如果传入值则不调用
      if (selectProps.value !== undefined) return;

      if (data && data.length) {
        if (autoSelectFirst) {
          selectProps.onChange?.(data[0][valueKey], null as any);
        }
      }
    },
    [autoSelectFirst, selectProps, valueKey],
  );

  // 设置内部的optionList并设置autoSelectFirst
  const setInnerOptionList = useCallback(
    (data: any[]) => {
      _setInnerOptionList(data);
      selectFirstOption(data);
      setLoading(false);
    },
    [selectFirstOption],
  );

  // 处理有group的情况
  const { hasGroup, hasSame, setOptionList } = useSelectGroup({
    serviceItem: {
      service,
      serviceArgs,
    },
    setInnerOptionList,
  });

  const {
    run,
    refresh,
    reset,
    loading: serviceLoading,
  } = useRequest((...args) => service(...(args && args.length ? args : serviceArgs)), {
    // 设置手动 || 外部传入的值 = 此处不调用接口
    manual: true,
    initialData: [],
    formatResult: ({ data }) => data || [],
    onSuccess: (data: any[]) => {
      // 如果存在group则，告知group 列表信息之后不做其他处理
      if (hasGroup) {
        return setOptionList!(data);
      }
      setInnerOptionList(data);
    },
  });

  useEffect(() => {
    if (propOptionList) {
      selectFirstOption(propOptionList);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 只执行一次
  useEffect(() => {
    // 设置手动 || 外部传入的值 = 此处不调用接口
    if (!(manual || !!propOptionList || hasSame)) {
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(() => {
    let list: Record<string, any>[] = [];
    if (propOptionList) {
      list = propOptionList;
    } else {
      list = innerOptionList;
    }
    return list.filter(optionListFilter);
  }, [innerOptionList, optionListFilter, propOptionList]);

  // 对外提供接口
  useImperativeHandle(ref, () => {
    return {
      ...selectRef.current!,
      run: (...args) => run(...args),
      refresh,
      reset,
    };
  });

  return (
    <Select<T>
      ref={selectRef}
      loading={loading || serviceLoading}
      showSearch
      filterOption={(input, option) =>
        (option as any).children.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }
      {...defaultSelectProps}
      {...selectProps}
    >
      {list.map((item) => {
        return (
          <Option key={item[valueKey]} value={item[valueKey]} item={item}>
            {item[labelKey]}
          </Option>
        );
      })}
    </Select>
  );
};

const SelectRef = React.forwardRef(BaseSelect) as <
  T extends SelectValue = SelectValue,
  R extends ServiceRes = ServiceRes,
  P extends any[] = any,
  O extends Record<string, any>[] = any,
>(
  props: BaseSelectIProps<T, R, P, O> & {
    ref?: React.Ref<BaseSelectRefProps<R, P>>;
  },
) => React.ReactElement;

export default SelectRef;
