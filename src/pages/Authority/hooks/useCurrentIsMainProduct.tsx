import { useMemo } from 'react';

/** 当前选中的是主产品 */
const useCurrentIsMainProduct = ({ state, dispatch }: any) => {
  const currentIsMainProduct = useMemo(() => {
    const { currentNode } = state;
    return currentNode && currentNode?.authFeaturesType === undefined;
  }, [state.currentNode]);

  return currentIsMainProduct;
};

export default useCurrentIsMainProduct;
