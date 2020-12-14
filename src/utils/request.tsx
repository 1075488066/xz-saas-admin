import { request, history } from 'umi';
import { message } from 'antd';

const callback = <T,>({
  res,
  resolve,
  reject,
}: {
  res: any;
  resolve: (value?: T | PromiseLike<T>) => void;
  reject: (reason?: any) => void;
}) => {
  if (res.code == 200) {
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
export const get: RequestMethod = <T,>(url: string, params = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, { method: 'GET', params, ...config }).then((res) => {
      callback<T>({ res, resolve, reject });
    });
  });
};

export const post: RequestMethod = <T,>(url: string, data = {}, config = {}) => {
  return new Promise<T>((resolve, reject) => {
    request<T>(url, {
      method: 'POST',
      data,
      ...config,
    })
      .then((res) => {
        callback<T>({ res, resolve, reject });
      })
      .catch((err) => {
        console.log(err);
      });
  });
};

export interface PromiseResult<T> {
  code: string | number;
  data: T;
  message: string;
}

const fetchCallback = <T,>({
  res,
  resolve,
  reject,
}: {
  res: PromiseResult<T>;
  resolve: (value?: PromiseResult<T> | PromiseLike<PromiseResult<T>> | undefined) => void;
  reject: (reason?: any) => void;
}) => {
  if (Number(res.code) === 200) {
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

export function fetchPost<T = any>(url: string, data = {}, config = {}) {
  return new Promise<PromiseResult<T>>((resolve, reject) => {
    request<PromiseResult<T>>(url, {
      method: 'POST',
      data,
      ...config,
    }).then((res) => {
      fetchCallback<T>({ res, resolve, reject });
    });
  });
}

// 单请求
export function fetchGet<T = any>(url: string, params = {}, config = {}) {
  return new Promise<PromiseResult<T>>((resolve, reject) => {
    request<PromiseResult<T>>(url, { method: 'GET', params, ...config }).then((res) => {
      fetchCallback<T>({ res, resolve, reject });
    });
  });
}
