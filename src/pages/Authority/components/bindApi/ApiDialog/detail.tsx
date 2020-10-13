import React from 'react';
import { StoreValue } from '../../../store';
import CurrentApiList from '../CurrentApiList';
import TotalApiList from '../TotalApiList';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}

const Detail = ({ state, dispatch }: PorpsValue) => {
  return (
    <div className="api-dialog-wrap">
      <div className="left-content">
        <TotalApiList state={state} dispatch={dispatch} />
      </div>
      <div className="right-content">
        <div className="api-dialog-header">已绑定接口列表</div>
        <CurrentApiList state={state} dispatch={dispatch} hidePagination={false} />
      </div>
    </div>
  );
};

export default Detail;
