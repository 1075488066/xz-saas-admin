import { useMemo } from 'react';

const useCurrentIsFuncNode = ({ state, dispatch }: any) => {
  const currentIsFuncNode = useMemo(() => {
    const { currentNode } = state;
    /** 0一级菜单1二级菜单2三级菜单3四级菜单4功能5五级菜单6应用 */
    return currentNode && currentNode.authFeaturesType === 4;
  }, [state.currentNode]);

  return currentIsFuncNode;
};
export default useCurrentIsFuncNode;
