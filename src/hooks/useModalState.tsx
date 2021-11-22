import { useState } from 'react';

export type Options =
  | {
      value?: boolean;
      beforeOpen?: (...args: any[]) => any;
      afterOpen?: (...args: any[]) => any;
      beforeClose?: (...args: any[]) => any;
      afterClose?: (...args: any[]) => any;
    }
  | undefined;

const useModalState = ({
  value = false,
  beforeOpen,
  afterOpen,
  beforeClose,
  afterClose,
}: Options = {}) => {
  const [visible, setVisible] = useState(value);

  const handleOpen = (...args: any[]) => {
    beforeOpen?.(...args);
    setVisible(true);
    afterOpen?.(...args);
  };

  const handleClose = (...args: any[]) => {
    beforeClose?.(...args);
    setVisible(false);
    afterClose?.(...args);
  };

  return {
    visible,
    setVisible,
    handleOpen,
    handleClose,
  };
};

export default useModalState;
