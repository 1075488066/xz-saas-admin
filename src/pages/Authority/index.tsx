import React, { useReducer, useRef } from 'react';
import { initState, reducer } from './store';
import AuthTree from './components/AuthTree';
import HeaderContent, { HeaderContentRef } from './components/HeaderContent';
import ApiList from './components/bindApi/ApiList';
// import PageList from './components/bindPage/PageList';
import AuthDetail from './components/AuthDetail';
import useCurrentIsFuncNode from './hooks/useCurrentIsFuncNode';
import './index.less';

const Authority = () => {
  const [state, dispatch] = useReducer(reducer, initState);
  const headerContentRef = useRef<HeaderContentRef>(null);

  const currentIsFuncNode = useCurrentIsFuncNode({ state, dispatch });

  console.log(state);

  return (
    <div className="authority-page">
      <div className="header-wrap">
        <HeaderContent ref={headerContentRef} state={state} dispatch={dispatch} />
      </div>
      <div className="main-wrap">
        <div className="auth-tree-wrap">
          <AuthTree state={state} dispatch={dispatch} headerContentRef={headerContentRef} />
        </div>
        <div
          className="right-wrap"
          style={{ gridTemplateRows: currentIsFuncNode ? '50%' : '100%' }}
        >
          <div className="auth-detail-wrap">
            <AuthDetail state={state} dispatch={dispatch} />
          </div>
          {/* <div className="api-list-wrap">
            <PageList state={state} dispatch={dispatch} />
          </div> */}
          {/* 绑定接口功能，则只在选中的权限是功能时才显示。其余时候隐藏且不占位 */}
          {currentIsFuncNode && (
            <div className="api-list-wrap">
              <ApiList state={state} dispatch={dispatch} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Authority;
