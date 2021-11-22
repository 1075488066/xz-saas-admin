import { useRef, useContext, useCallback } from 'react';
import Context, { ServiceItem, SelectInst } from '../Context';

const useSelectGroup = ({
  serviceItem: { service, serviceArgs },
  setInnerOptionList,
}: {
  serviceItem: ServiceItem;
  setInnerOptionList: (data: any[]) => void;
}) => {
  const ctx = useContext(Context);
  // 记录当前Select的实例
  const insRef = useRef<SelectInst>({ setOptionList: setInnerOptionList });
  const indexRef = useRef(-1);
  const hasSameRef = useRef(false);

  const setOptionList = useCallback(
    (data) => {
      if (ctx.hasGroup) {
        ctx.setOptionLists(indexRef.current, data);
      }
    },
    [ctx],
  );

  const getOptionList = useCallback(() => {
    if (ctx.hasGroup) {
      return ctx.getOptionLists(indexRef.current);
    }
  }, [ctx]);

  // 如果不存在则直接返回
  if (!ctx.hasGroup) {
    return { hasGroup: false, hasSame: false };
  }

  // indexRef === -1 代表该组件第一次注册
  if (indexRef.current === -1) {
    /**
     * 1、hasSame 是否存在相同的服务和调用参数
     * 2、index 服务所处的下标
     */
    const { hasSame, index } = ctx.registerInstance(insRef.current, {
      service,
      serviceArgs,
    });
    hasSameRef.current = hasSame;
    indexRef.current = index;
    // 如果已经存在相同service，则尝试从中获取列表信息
    if (hasSame) {
      const optionList = getOptionList();
      if (optionList && optionList.length) {
        setTimeout(() => {
          setInnerOptionList(optionList);
        }, 0);
      }
    }
  }

  return {
    hasGroup: true,
    hasSame: hasSameRef.current,
    setOptionList,
    getOptionList,
  };
};

export default useSelectGroup;
