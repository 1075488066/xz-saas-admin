import { createContext } from 'react';
import type { Result } from 'ahooks/es/useAntdTable';
// import type { SelectSysListItem } from '../../service';

export interface ContextProps {
  tableRes: Result<any>;
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
