import { parse, ParsedUrlQuery } from 'querystring';
import moment from 'moment';
import Hashids from 'hashids';

/**
 * 获取时间区间 今天 | 昨天 | 7天 | 30天
 * @param type String
 */
export const getTime = (type: string): moment.Moment[] | void => {
  if (typeof type !== 'string') {
    return console.error('type is not string');
  }
  if (type === 'now') {
    return [moment().startOf('day'), moment().endOf('day')];
  }
  if (type === 'yester') {
    return [moment().subtract(1, 'days').startOf('day'), moment().subtract(1, 'days').endOf('day')];
  }
  if (type === 'week') {
    return [moment().subtract(1, 'weeks').startOf('day'), moment().endOf('day')];
  }
  if (type === 'month') {
    return [moment().subtract(1, 'months').startOf('day'), moment().endOf('day')];
  }
  return [moment().startOf('day'), moment()];
};

const getProto = Object.getPrototypeOf;
const hasOwn = {}.hasOwnProperty;
const fnToString = hasOwn.toString;
const ObjectFunctionString = fnToString.call(Object);

export const isPlainObject = (obj: object) => {
  let proto;
  let Ctor;
  if (!obj || toString.call(obj) !== '[object Object]') {
    return false;
  }
  proto = getProto(obj);
  if (!proto) {
    return true;
  }
  Ctor = hasOwn.call(proto, 'constructor') && proto.constructor;
  return typeof Ctor === 'function' && fnToString.call(Ctor) === ObjectFunctionString;
};

export const getIdentifier = (length: number = 8): string => {
  const len: number = length / 2;
  // 取 36进制随机数
  const str: string = Math.random().toString(36).substring(2);
  // 取 36进制时间戳
  const timestamp: string = new Date().getTime().toString(36);
  // 输出 后一半随机数 + 后一半时间戳
  return str.substring(str.length - len) + timestamp.substring(timestamp.length - len);
};

// 将file转成base64
export function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

export const getSuffix = (filename) => {
  const pos = filename.lastIndexOf('.');
  let suffix = '';
  if (pos !== -1) {
    suffix = filename.substring(pos);
  }
  return suffix;
};

// 生成hashId
export const getHashids = (...args) => {
  return new Hashids(...args);
};

// 获取图片尺寸
export const getImageSize = (file) => {
  return new Promise<{ w: number; h: number } | null>((resolve) => {
    if (!file.type.startsWith('image/')) {
      return resolve(null);
    }
    try {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file); // 根据图片路径读取图片
      fileReader.onload = function (e) {
        const img = new Image();
        img.src = this.result as string;
        img.onload = function () {
          return resolve({
            w: img.naturalWidth,
            h: img.naturalHeight,
          });
        };
        img.onerror = function () {
          return resolve(null);
        };
      };
    } catch (e) {
      return resolve(null);
    }
  });
};

export const disabledDate = (current) => {
  return current && current < moment().startOf('day');
};

export const disabledNewDate = (current) => {
  return current && current > moment().endOf('day');
};

export function getPageQuery(search?: string): ParsedUrlQuery {
  if (search && search.indexOf('?') > -1) {
    search = search.split('?')[1];
  } else if (search === undefined) {
    search = window.location.href.split('?')[1];
  }
  return parse(search);
}
