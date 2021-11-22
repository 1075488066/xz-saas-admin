import { createContext } from 'react';
import type { Result } from 'ahooks/es/useAntdTable';
import type { FormInstance } from 'antd/lib/form';
import type { SelectUserInfoListItem, SelectUserInfoListForm } from '../../service';

export interface ContextProps {
  form: FormInstance<SelectUserInfoListForm>;
  tableRes: Result<SelectUserInfoListItem>;
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
