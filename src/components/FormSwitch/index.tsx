import React from 'react';
import { Switch } from 'antd';
import { SwitchProps, SwitchChangeEventHandler } from 'antd/lib/switch';

interface FormSwitchProps extends Omit<SwitchProps, 'checked' | 'onChange'> {
  checkedValue?: any;
  unCheckedValue?: any;
  checked?: any;
  onChange?: (checked: any, event: MouseEvent) => void;
}

const FormSwitch: React.FC<FormSwitchProps> = (props) => {
  const checkedValue = props.checkedValue == null ? 1 : props.checkedValue;
  const unCheckedValue = props.unCheckedValue == null ? 0 : props.unCheckedValue;

  const onChange: SwitchChangeEventHandler = (_checked, event) => {
    if (props.onChange) {
      props.onChange(_checked ? checkedValue : unCheckedValue, event);
    }
  };

  const checked = props.checked === checkedValue;

  return <Switch {...{ ...props, checked, onChange }} />;
};

export default FormSwitch;
