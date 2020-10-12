import React, { useReducer } from 'react';
import { initState, reducer } from './store';
import AuthTree from './components/AuthTree';
import HeaderContent from './components/HeaderContent';
import ApiList from './components/bindApi/ApiList';
import PageList from './components/bindPage/PageList';
import AuthDetail from './components/AuthDetail';
import './index.less';
const Authority = () => {
  const [state, dispatch] = useReducer(reducer, initState);
  return (
    <div className="authority-page">
      <div className="header-wrap">
        <HeaderContent state={state} dispatch={dispatch} />
      </div>
      <div className="main-wrap">
        <div className="auth-tree-wrap">
          <AuthTree state={state} dispatch={dispatch} />
        </div>
        <div className="right-wrap">
          <div className="auth-detail-wrap">
            <AuthDetail state={state} dispatch={dispatch} />
          </div>
          <div className="api-list-wrap">
            <PageList state={state} dispatch={dispatch} />
          </div>
          <div className="api-list-wrap">
            <ApiList state={state} dispatch={dispatch} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Authority;
