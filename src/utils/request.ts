import { request, history } from 'umi';
import { message } from 'antd';

const callback = <T>({
  res,
  resolve,
  reject,
}: {
  res: any;
  resolve: (value?: T | PromiseLike<T>) => void;
  reject: (reason?: any) => void;
}) => {
  console.log(res)
  if (res.code === 200) {
    resolve(res);
  } else if (
    res.code === 500001 ||
    res.code === 500002 ||
    res.code === 500003 ||
    res.code === 500004 ||
    res.code === 500005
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

interface RequestMethod {
  <T = any>(url: string, data?: {}, config?: {}): Promise<T>;
}

// 单请求
export const get: RequestMethod = <T>(url: string, params = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, { method: 'GET', params, ...config }).then((res) => {
      console.log(res)
      callback<T>({ res, resolve, reject });
    });
  });
};

export const post: RequestMethod = <T>(url: string, data = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, {
      method: 'POST',
      data,
      ...config,
    }).then((res) => {
      console.log(res)
      // callback<T>({ res, resolve, reject });
    }).catch(err => {
      console.log(err)
    });
  });
};
