import React, { useState, useEffect, useRef, useCallback } from 'react';
import { get, post } from '@/utils/request';
/**
 *
 * @param {Boolean} manual 初始时是否执行
 * @param {Function} service 异步函数
 * @param {Object} defaultParams	默认参数
 * @param {Function} formatResult 格式化数据
 * @param {Function} onSuccess 请求成功
 * @param {Function} onError 请求失败
 * @returns {Object}  run: 手动执行	data:返回的数据	loading:loading
 */
const useRequest = ({
  manual = true,
  service,
  defaultParams,
  formatResult,
  onSuccess,
  onError,
}) => {
  const mount = useRef(true);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  useEffect(() => {
    // 页面隐藏显示之后重新请求数据
    document.addEventListener('visibilitychange', () => {
      setIsHidden(document.hidden);
    });
    if (manual) {
      mount.current = false;
      run(defaultParams);
    }
  }, [defaultParams, manual, run]);
  useEffect(() => {
    if (isHidden && !mount.current) {
      run(defaultParams);
    }
  }, [defaultParams, isHidden, run]);
  const run = useCallback(
    async params => {
      try {
        setLoading(true);
        let result = await service(params);
        if (formatResult) {
          result = formatResult(result);
        }
        setData(result);
        setLoading(false);
        if (onSuccess) {
          onSuccess(result);
        }
      } catch (err) {
        if (onError) {
          onError(err);
        }
        setLoading(false);
      }
    },
    [service, formatResult, onSuccess, onError],
  );
  return { run, data, loading };
};

export default useRequest;
