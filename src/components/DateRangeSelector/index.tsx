import React, { forwardRef, useImperativeHandle } from 'react';
import { DatePicker, Button } from 'antd';
import moment from 'moment';
import { getTime } from '@/utils/index';
const { RangePicker } = DatePicker;

interface DateRangeSelectorParams {
  onChange?: (value: moment.Moment[] | void) => void;
  value?: moment.Moment[];
  other?: any;
}

const DateRangeSelector = ({ onChange, value, other }: DateRangeSelectorParams, ref: any) => {
  useImperativeHandle(ref, () => {
    return {};
  });
  const setTimer = (type: string) => {
    if (onChange) {
      onChange(getTime(type));
    }
  };
  return (
    <div>
      <RangePicker
        showTime={{ format: 'HH:mm' }}
        format="YYYY-MM-DD HH:mm"
        onChange={onChange}
        value={value}
        {...other}
        style={{ width: 400 }}
      />
      <div style={{ display: 'inline-block', whiteSpace: 'nowrap', width: '50%' }}>
        <Button
          style={{ marginLeft: 20 }}
          onClick={() => {
            setTimer('now');
          }}
        >
          今
        </Button>
        <Button
          style={{ marginLeft: 20 }}
          onClick={() => {
            setTimer('yester');
          }}
        >
          昨
        </Button>
        <Button
          style={{ marginLeft: 20 }}
          onClick={() => {
            setTimer('week');
          }}
        >
          近7天
        </Button>
        <Button
          style={{ marginLeft: 20 }}
          onClick={() => {
            setTimer('month');
          }}
        >
          近30天
        </Button>
      </div>
    </div>
  );
};

export default forwardRef(DateRangeSelector);
