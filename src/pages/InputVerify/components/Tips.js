import React, { useState, useEffect } from 'react';
import { CloseCircleFilled, CloseOutlined, InfoCircleFilled } from '@ant-design/icons';

const errorState = {
  backgroundColor: '#fff1f0',
  border: '1px solid #f24e1f',
};
const infoState = {
  backgroundColor: '#FFFBE6',
  border: '1px solid #FFA016',
};

const Tips = ({ tipStatus }) => {
  const [show, setShow] = useState(true);

  return (
    <>
      {show ? (
        <div className="tips-box" style={tipStatus === 1 ? errorState : infoState}>
          <div>
            {tipStatus === 1 ? (
              <CloseCircleFilled className="clear-icon-error" />
            ) : (
              <InfoCircleFilled className="clear-icon-info" />
            )}
            您提交的企业信息认证未通过，请根据失败原因修正后重新提交认证，原因：
          </div>
          <CloseOutlined onClick={() => setShow(false)} />
        </div>
      ) : null}
    </>
  );
};
export default Tips;
