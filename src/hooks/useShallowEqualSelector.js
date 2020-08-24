import { useSelector, shallowEqual } from 'dva';

const useShallowEqualSelector = selector => {
  return useSelector(selector, shallowEqual);
};

export default useShallowEqualSelector;
