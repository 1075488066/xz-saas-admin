// import { get } from '@/utils/request';
// import { TableListPagination, TableListParams, TableListData } from './data.d';
// export const getTableData = (params: TableListPagination, values: TableListParams) => {
//   return get('', {
//     pageSize: params.pageSize,
//     currentPage: params.current,
//     ...values,
//   }).then((response: any) => {
//     return {
//       total: response.data.total,
//       list: response.data.records,
//     };
//   })
// };