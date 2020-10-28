import moment from 'moment';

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
    return [
      moment().subtract(1, 'days').startOf('day'),
      moment().subtract(1, 'days').endOf('day'),
    ];
  }
  if (type === 'week') {
    return [
      moment().subtract(1, 'weeks').startOf('day'),
      moment().endOf('day'),
    ];
  }
  if (type === 'month') {
    return [
      moment().subtract(1, 'months').startOf('day'),
      moment().endOf('day'),
    ];
  }
  return [moment().startOf('day'), moment()];
};

const getProto = Object.getPrototypeOf;
const hasOwn = {}.hasOwnProperty;
const fnToString = hasOwn.toString;
const ObjectFunctionString = fnToString.call(Object);

export const isPlainObject = (obj: object) => {
  var proto, Ctor;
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
  let len: number = length / 2;
  // 取 36进制随机数
  let str: string = Math.random().toString(36).substring(2);
  // 取 36进制时间戳
  let timestamp: string = new Date().getTime().toString(36);
  // 输出 后一半随机数 + 后一半时间戳
  return str.substring(str.length - len) + timestamp.substring(timestamp.length - len);
}