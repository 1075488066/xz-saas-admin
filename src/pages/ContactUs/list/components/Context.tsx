import { createContext } from 'react';
import { Result } from 'ahooks/es/useAntdTable';
import { GetContactListRes } from '../services';

export interface ContextProps {
  tableRes: Result<GetContactListRes>;
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
