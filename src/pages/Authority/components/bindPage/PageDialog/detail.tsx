import React from 'react';
import { StoreValue } from '../../../store';
import CurrentPageList from '../CurrentPageList';
import TotalPageList from '../TotalPageList';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}

const Detail = ({ state, dispatch }: PorpsValue) => {
  return (
    <div className="api-dialog-wrap">
      <div className="left-content">
        <TotalPageList state={state} dispatch={dispatch} />
      </div>
      <div className="right-content">
        <div className="api-dialog-header">已绑定页面列表</div>
        <CurrentPageList state={state} dispatch={dispatch} hidePagination={false} />
      </div>
    </div>
  );
};

export default Detail;
