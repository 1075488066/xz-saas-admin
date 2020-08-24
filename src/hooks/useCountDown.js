import { useCallback, useState, useRef } from 'react';

const useCountDown = ({ second = 60, running = false } = {}) => {
  const [_running, setRunning] = useState(running);
  const [_second, setSecond] = useState(second);
  const timer = useRef();

  const stop = useCallback(() => {
    setRunning(false);
    clearInterval(timer.current);
  }, []);

  const start = useCallback(() => {
    setSecond(second);
    setRunning(true);

    timer.current = setInterval(() => {
      setSecond(s => {
        s = s - 1;
        if (s <= 0) {
          s = 0;
          stop();
        }
        return s;
      });
    }, 1000);
  }, [second, stop]);

  return {
    running: _running,
    second: _second,
    start,
    stop,
  };
};

export default useCountDown;
