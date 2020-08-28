import { get, post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
interface WithdrawApplyOuterId {
  withdrawApplyOuterId: string;
}

interface WithdrawalList {
  teaId: string;
  startTime: string;
  endTime: string;
  withdrawApplyStatus: string;
}

// 查询申请人列表
export const getApplicantList = () => get('/saasoperation/sysWithdrawApply/findSysWithdrawApplyTeaIdAndTeaNamePlatformManagement')

// 提现通过
export const auditSysWithdrawApplyPass = (params: WithdrawApplyOuterId) => post('/saasoperation/sysWithdrawApply/auditSysWithdrawApplyPass', params)

// 提现拒绝
export const auditSysWithdrawApplyDefeated = (params: WithdrawApplyOuterId) => post('/saasoperation/sysWithdrawApply/auditSysWithdrawApplyDefeated', params)

// 提现列表
export const findWithdrawalList = ({ current, pageSize }: PaginatedParams[0],
  formData: WithdrawalList) => {
  let values: any = { ...formData };
  if (values.date && values.date.length > 0) {
    values.startTime = values.date[0];
    values.endTime = values.date[1];
    delete values.date;
  }
  return get('/saasoperation/sysWithdrawApply/findSysWithdrawApplyPlatformManagement', {
    currentPage: current,
    pageSize,
    ...values,
  }).then(res => {
    return {
      total: res.data.total,
      list: res.data.records,
    }
  });
}

export const reviewStatusList: { name: string, id: number }[] = [
  {
    id: 0,
    name: '待审核'
  },
  {
    id: 1,
    name: '审核通过'
  },
  {
    id: 2,
    name: '审核失败'
  },
  {
    id: 3,
    name: '已取消'
  }
]