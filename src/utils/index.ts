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
    return [moment().startOf('day'), moment()];
  }
  if (type === 'yester') {
    return [moment().subtract(1, 'days').startOf('day'), moment().subtract(1, 'days').endOf('day')];
  }
  if (type === 'week') {
    return [moment().subtract(1, 'weeks'), moment()];
  }
  if (type === 'month') {
    return [moment().subtract(1, 'months'), moment()];
  }
  return [moment().startOf('day'), moment()];
};

// 生成唯一id
export const getUniqueId = (prefix = 'xz') => {
  return prefix + (Math.random() + '').replace(/\D/g, '');
};
