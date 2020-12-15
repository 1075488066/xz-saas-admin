import { useState, useMemo } from 'react';

const Test = () => {
  const [state, setState] = useState(false);
  const state1 = useMemo(() => {
    return !state;
  }, []);
  return null;
};

export default Test;
