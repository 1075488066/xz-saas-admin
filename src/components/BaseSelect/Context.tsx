import { createContext } from 'react';
import { PromiseResult } from '@/utils/request';

export interface ServiceItem {
  service: (...args: any) => Promise<PromiseResult<any>>;
  serviceArgs: any[];
}

export interface SelectInst {
  setOptionList: (data: any[]) => void;
}

export interface ContextProps {
  hasGroup: boolean;
  registerInstance: (
    inst: SelectInst,
    serviceItem: ServiceItem,
  ) => {
    index: number;
    hasSame: boolean;
  };
  setOptionLists: (index: number, newOptionList: any[]) => void;
  getOptionLists: (index: number) => any[] | undefined;
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
