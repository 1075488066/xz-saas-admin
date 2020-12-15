import { useRequest } from 'ahooks';
import { findSysMainProductListNew } from '@/services/pageList';

/** 主产品列表 */
const useMainProductList = () => {
  const mainProductList = useRequest(findSysMainProductListNew, {
    initialData: [],
    formatResult: (res) => res.data,
  });
  return mainProductList;
};

export default useMainProductList;
