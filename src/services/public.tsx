// 分页参数
export interface PageParams {
  currentPage: number;
  pageSize: number;
}
// 分页返回值
export interface PageRes<T> {
  /** 当前第几页 */
  current: number;
  /** 总条数 */
  total: number;
  /** 记录列表 */
  records: T[];
}

export interface AhooksSearch {
  type: 'simple' | 'advance';
  changeType: () => void;
  submit: () => void;
  reset: () => void;
}
