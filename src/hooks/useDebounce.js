import React, { useEffect, useRef, useCallback } from 'react';
/**
 * 防抖hook
 * @param {*} fn
 * @param {*} wait
 */
const useDebounce = (fn, wait = 300) => {
  const timer = useRef();
  const fnRef = useRef(fn);
  const cancel = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
  }, []);
  const run = useCallback(
    (...args) => {
      cancel();
      timer.current = setTimeout(() => {
        fnRef.current(...args);
      }, wait);
    },
    [wait, cancel],
  );
  useEffect(() => {
    cancel();
    return cancel;
  }, [cancel]);
  return {
    run,
    cancel,
  };
};

export default useDebounce;
