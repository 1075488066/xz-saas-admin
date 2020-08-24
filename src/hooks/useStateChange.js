import { useState, useEffect } from 'react';

const useStateChange = (initState, callback) => {
  const [state, setState] = useState(initState);

  useEffect(() => {
    callback && callback(state);
  }, [state, callback]);

  return [state, setState];
};

export default useStateChange;
