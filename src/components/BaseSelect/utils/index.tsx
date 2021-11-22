import { shallowEqual } from 'react-redux';

export const shallowEqualServiceArgs = (oldVal: any[], newVal: any[]): boolean => {
  if (oldVal === newVal) return true;
  const oldLen = oldVal.length;
  const newLen = newVal.length;
  if (oldLen !== newLen) return false;
  for (let i = 0; i < oldLen; i++) {
    if (!shallowEqual(oldVal[i], newVal[i])) {
      return false;
    }
  }
  return true;
};
