import { request, history } from 'umi';
import { message } from 'antd';

const callback = ({ res, res: { code }, resolve, reject }: any) => {
  if (code === 200) {
    resolve(res);
  } else if (
    code === 500001 ||
    code === 500002 ||
    code === 500003 ||
    code === 500004 ||
    code === 500005
  ) {
    // 跳转到登录页面前，取消其他所有网络请求
    // cancelAllRequest();
    message.error(res.message || '请求失败～');
    history.push('/user/login');
  } else {
    message.error(res.message || '请求失败～');
    reject(res);
  }
};

// 单请求
export const get = <T = any>(url: string, params = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, { method: 'GET', params, ...config }).then((res) => {
      callback({ res, resolve, reject });
    });
  });
};

export const post = <T = any>(url: string, data = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, {
      method: 'POST',
      data,
      ...config,
    }).then((res) => {
      callback({ res, resolve, reject });
    });
  });
};
