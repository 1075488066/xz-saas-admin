import { createContext } from 'react';
import type { Result } from 'ahooks/es/useAntdTable';
import type { FormInstance } from 'antd/lib/form';

export interface ContextProps {
  form: FormInstance<any>;
  tableRes: Result<any>;
  typelist: any[];
  productlist: any[];
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
