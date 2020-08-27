import { parse } from 'querystring';
import Hashids from 'hashids';

/* eslint no-useless-escape:0 import/prefer-default-export:0 */
const reg = /(((^https?:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+(?::\d+)?|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)$/;

export const isUrl = (path: string): boolean => reg.test(path);

export const isAntDesignPro = (): boolean => {
  if (ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION === 'site') {
    return true;
  }
  return window.location.hostname === 'preview.pro.ant.design';
};

// 给官方演示站点用，用于关闭真实开发环境不需要使用的特性
export const isAntDesignProOrDev = (): boolean => {
  const { NODE_ENV } = process.env;
  if (NODE_ENV === 'development') {
    return true;
  }
  return isAntDesignPro();
};

export const getPageQuery = () => parse(window.location.href.split('?')[1]);

export const getSuffix = (filename: string) => {
  const pos = filename.lastIndexOf('.');
  let suffix = '';
  if (pos !== -1) {
    suffix = filename.substring(pos);
  }
  return suffix;
};

// 生成hashId
export const getHashids = (...args: any[]) => {
  return new Hashids(...args);
};
// 获取图片尺寸
export const getImageSize = (file: File) => {
  return new Promise<{ w?: number; h?: number } | null>((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve(null);
    }
    try {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file); // 根据图片路径读取图片
      fileReader.onload = function () {
        const img = new Image();
        img.src = this.result as string;
        img.onload = function () {
          resolve({
            w: img.naturalWidth,
            h: img.naturalHeight,
          });
        };
        img.onerror = function () {
          resolve(null);
        };
      };
    } catch (e) {
      resolve(null);
    }
  });
};
//生成唯一id
export const getUniqueId = (prefix: string = 'xz'): string => {
  return prefix + (Math.random() + '').replace(/\D/g, '');
};


const getProto = Object.getPrototypeOf;
const hasOwn = {}.hasOwnProperty;
const fnToString = hasOwn.toString;
const ObjectFunctionString = fnToString.call(Object);

export const isPlainObject = (obj: any) => {
  var proto, Ctor;
  if (!obj || toString.call(obj) !== '[object Object]') {
    return false;
  }
  proto = getProto(obj);
  if (!proto) {
    return true;
  }
  Ctor = hasOwn.call(proto, 'constructor') && proto.constructor;
  return (
    typeof Ctor === 'function' && fnToString.call(Ctor) === ObjectFunctionString
  );
};
