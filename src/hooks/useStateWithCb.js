import { useState, useRef, useEffect, useCallback } from 'react';

const useStateWithCb = (initialVal) => {
  const [state, _setState] = useState(() => initialVal);
  const [random, setRandom] = useState(() => Math.random());
  const cbs = useRef([]);

  const setState = useCallback(
    (newState, cb) => {
      if (cb) {
        cbs.current.push(cb);
      }
      if (Object.is(state, newState)) {
        setRandom(Math.random());
      }
      _setState(newState);
    },
    [state],
  );

  useEffect(() => {
    if (cbs.current) {
      let _cbs = cbs.current;
      cbs.current = [];
      _cbs.forEach((_cb) => _cb());
    }
  }, [state, random]);

  return [state, setState];
};
export default useStateWithCb;
