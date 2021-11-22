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
  resolve: (value: PromiseResult<T> | PromiseLike<PromiseResult<T>>) => void;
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

export interface PromiseResult<T> {
  code: string | number;
  data: T;
  message: string;
}

function httpCallback<T>({
  res,
  resolve,
  reject,
  options,
}: {
  res: PromiseResult<T>;
  resolve:
    | ((value: T | PromiseLike<T>) => void)
    | ((value: PromiseResult<T> | PromiseResult<PromiseLike<T>>) => void);
  reject: (reason?: any) => void;
  options?: OptionsWithFull;
}) {
  const result: any = options?.full ? res : res.data;
  if (Number(res.code) === 200) {
    resolve(result);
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
}

interface Options {
  full?: true | false;
}
interface OptionsWithFull extends Options {
  full: true;
}

function httpPost<T>(
  url: string,
  data?: Record<string, any>,
  config?: Record<string, any>,
): Promise<T>;
function httpPost<T>(
  url: string,
  data?: Record<string, any>,
  config?: Record<string, any>,
  options?: OptionsWithFull,
): Promise<PromiseResult<T>>;
function httpPost<T>(
  url: string,
  data?: Record<string, any>,
  config?: Record<string, any>,
  options?: Options,
): Promise<T>;
function httpPost<T = any>(
  url: string,
  data?: Record<string, any>,
  config?: Record<string, any>,
  options?: any,
) {
  // return new Promise<PromiseResult<T>>((resolve, reject) => {
  //   request<PromiseResult<T>>(url, {
  //     method: 'POST',
  //     data,
  //     ...config,
  //   }).then((res) => {
  //     httpCallback<T>({ res, resolve, reject });
  //   });
  // });
  return http<T>({ url, method: 'post', data, config, options });
}
export { httpPost };

function httpGet<T>(
  url: string,
  params?: Record<string, any>,
  config?: Record<string, any>,
): Promise<T>;
function httpGet<T>(
  url: string,
  params?: Record<string, any>,
  config?: Record<string, any>,
  options?: OptionsWithFull,
): Promise<PromiseResult<T>>;
function httpGet<T>(
  url: string,
  params?: Record<string, any>,
  config?: Record<string, any>,
  options?: Options,
): Promise<T>;
// 单请求
function httpGet<T = any>(
  url: string,
  params?: Record<string, any>,
  config?: Record<string, any>,
  options?: any,
) {
  // return new Promise<PromiseResult<T>>((resolve, reject) => {
  //   request<PromiseResult<T>>(url, { method: 'GET', params, ...config }).then((res) => {
  //     httpCallback<T>({ res, resolve, reject });
  //   });
  // });
  return http<T>({ url, method: 'get', data: params, config, options });
}
export { httpGet };

function http<T>({
  url,
  method,
  data,
  config,
  options,
}: {
  url: string;
  method: 'get' | 'post';
  data?: Record<string, any>;
  config?: Record<string, any>;
  options?: any;
}) {
  return new Promise<T>((resolve, reject) => {
    const p =
      method === 'get'
        ? request<PromiseResult<T>>(url, { method: 'GET', params: data, ...config })
        : request<PromiseResult<T>>(url, {
            method: 'POST',
            data,
            ...config,
          });
    p.then((res) => {
      httpCallback<T>({ res, resolve, reject, options });
    }).catch((err) => {
      if (err && err.message === 'Network Error') {
        message.error('网络异常，请稍后重试～');
      }
      reject(err);
    });
  });
}
