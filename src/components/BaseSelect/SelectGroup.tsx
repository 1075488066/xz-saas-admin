import React, { useCallback, useRef } from 'react';
import Context, { ServiceItem, SelectInst } from './Context';
import { shallowEqualServiceArgs } from './utils';

const SelectGroup: React.FC = ({ children }) => {
  // 服务列表
  const services = useRef<ServiceItem[]>([]);
  // select实例列表
  const selectInsts = useRef<SelectInst[][]>([]);
  // 存储每个服务对应的返回值列表数组
  const optionLists = useRef<any[][]>([]);
  // 提供给子组件注册实例
  const registerInstance = useCallback((inst: SelectInst, serviceItem: ServiceItem) => {
    const { service, serviceArgs } = serviceItem;
    // 查找是否存在相同的service和调用参数
    const index = services.current.findIndex((old) => {
      return old.service === service && shallowEqualServiceArgs(old.serviceArgs, serviceArgs);
    });
    const hasSame = index > -1;
    /** 如果存在相同的调用方法和参数，则直接复用，需要把select实例保存起来 */
    if (hasSame) {
      // 判断当前实例是否首次注册
      const oldInst = selectInsts.current[index].find((selectInst) => selectInst === inst);
      // 首次注册
      if (!oldInst) {
        selectInsts.current[index].push(inst);
      }
      return { index, hasSame };
    } else {
      selectInsts.current.push([inst]);
      return { index: services.current.push(serviceItem) - 1, hasSame };
    }
  }, []);

  // 移除实例 todo
  const unRegisterInstance = useCallback((inst: SelectInst) => {
    selectInsts.current.forEach((insts) => {
      const index = insts.findIndex((selectInst) => selectInst === inst);
      if (index > -1) {
        insts.splice(index, 1);
      }
    });
  }, []);

  // 设置下拉数据
  const setOptionLists = useCallback(
    (index: number, newOptionList: any[]) => {
      if (index === optionLists.current.length) {
        optionLists.current.push(newOptionList);
      } else {
        optionLists.current[index] = newOptionList;
      }
      // 通知子组件
      selectInsts.current[index].forEach((selectInst) => {
        selectInst.setOptionList(newOptionList);
      });
    },
    [optionLists],
  );

  // 获取下拉数据
  const getOptionLists = useCallback((index: number) => {
    return optionLists.current[index];
  }, []);

  return (
    <Context.Provider
      value={{
        hasGroup: true,
        registerInstance,
        setOptionLists,
        getOptionLists,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export default SelectGroup;
