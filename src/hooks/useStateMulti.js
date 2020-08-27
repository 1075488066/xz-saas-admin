import { useState, useCallback } from 'react';
import { isPlainObject } from '@/utils/utils';

const useStateMulti = (initState) => {
  const [state, _setState] = useState(initState);

  const setState = useCallback((updatedValues) => {
    if (isPlainObject(updatedValues)) {
      _setState((prevState) => {
        return {
          ...prevState,
          ...updatedValues,
        };
      });
    }
  }, []);

  return [state, setState];
};

export default useStateMulti;
