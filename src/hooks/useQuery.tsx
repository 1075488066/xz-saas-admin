import { useMemo, useRef } from 'react';
import { useLocation } from 'umi';
import { ParsedUrlQuery } from 'querystring';
import { getPageQuery } from '@/utils/index';

export const StringType: string = String('');
export const StringArrayType: string[] = [StringType];
export const NumberType: number = Number(0);
export const NumberArrayType: number[] = [NumberType];
export const BooleanType: boolean = Boolean(false);
export const BooleanArrayType: boolean[] = [BooleanType];

export type OptionValueType =
  | typeof StringType
  | typeof StringArrayType
  | typeof NumberType
  | typeof NumberArrayType
  | typeof BooleanType
  | typeof BooleanArrayType
  | undefined;

// /** 根据type转换value的值类型 */
function convertType(
  value: ParsedUrlQuery[keyof ParsedUrlQuery],
  type: OptionValueType,
): OptionValueType {
  if (value === undefined) return value;
  /** 字符串类型 | 数值类型  */
  if (type === StringType || type === NumberType || type === BooleanType) {
    if (Array.isArray(value)) {
      value = value[0];
    }
    if (type === NumberType) {
      return Number(value);
    }
    if (type === BooleanType) {
      return value === 'true';
    }
    return value;
  }
  /** 字符串数组 | 数值数组  */
  if (type === NumberArrayType || type === StringArrayType || type === BooleanArrayType) {
    if (Array.isArray(value)) {
      if (type === NumberArrayType) {
        return value.map((val) => Number(val));
      }
      if (type === BooleanArrayType) {
        return value.map((val) => val === 'true');
      }
      return value;
    }
    if (type === NumberArrayType) {
      return [Number(value)];
    }
    if (type === BooleanArrayType) {
      return [value === 'true'];
    }
    return [value];
  }
  return value;
}

export default function useQuery<T extends Record<string, any> = ParsedUrlQuery>(options?: T) {
  const location = useLocation();
  // 存储option
  const optionsRef = useRef(options);

  const query = useMemo(() => {
    // 获取url中的query
    const pageQuery = getPageQuery(location.search);
    // 存储类型转换之后的结果
    const result: Record<string, OptionValueType> = { ...pageQuery };

    // 如果有选项配置
    if (optionsRef.current) {
      Object.keys(optionsRef.current).forEach((key) => {
        if (pageQuery[key]) {
          // 类型转换
          result[key] = convertType(pageQuery[key], optionsRef.current![key]);
        }
      });
      return result as T;
    }
    return pageQuery as T;
  }, [location.search]);

  return [query];
}
