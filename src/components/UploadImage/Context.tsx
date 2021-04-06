import { createContext } from 'react';

export interface ContextProps {
  disabled: boolean;
  maxLength: number;
  images: string[];
  setImages: (value: string[]) => void;
  showUploadBtn: boolean;
  size: number;
}

const Context: React.Context<ContextProps> = createContext({} as ContextProps);

export default Context;
