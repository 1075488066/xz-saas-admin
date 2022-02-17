import React, { useMemo } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import moment from 'moment';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import {
  findWithdrawalList,
  auditSysWithdrawApplyPass,
  auditSysWithdrawApplyDefeated,
  reviewStatusList,
  rollbackFund,
} from '@/services/withdrawalAudit';
import QueryFrom from './components/QueryForm';

const TableList = () => {
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, refresh } = useAntdTable(findWithdrawalList, {
    defaultPageSize: 10,
    form,
  });
  // 通过
  const handlePass = useRequest(auditSysWithdrawApplyPass, {
    manual: true,
    onSuccess: () => {
      message.success('申请成功!');
      refresh();
    },
  });
  // 拒绝
  const handleDefeated = useRequest(auditSysWithdrawApplyDefeated, {
    manual: true,
    onSuccess: () => {
      message.success('申请成功!');
      refresh();
    },
  });
  // 回退
  const handleRollbackFund = useRequest(rollbackFund, {
    manual: true,
    onSuccess: () => {
      message.success('回退成功!');
      refresh();
    },
  });
  const columns = useMemo(() => {
    return [
      {
        title: '申请单号',
        dataIndex: 'withdrawApplyOuterId',
      },
      {
        title: '提现金额',
        dataIndex: 'withdrawApplyAmount',
        render: (text: number) => {
          return text.toFixed(2);
        },
      },
      {
        title: '银行卡',
        width: 200,
        dataIndex: 'bankName',
        render: (text: string, record: any) => {
          return (
            <div className="">
              <span>{record.bankName}-</span>
              <span>{record.openingBank}-</span>
              <span>{record.bankCardName}-</span>
              <span>{record.cardNo}-</span>
              <span>({record.accountType === 0 ? '公' : '私'})</span>
            </div>
          );
        },
      },
      {
        title: '附加信息',
        dataIndex: 'remark',
      },
      {
        title: '申请商家',
        dataIndex: 'dealerName',
      },
      {
        title: '申请时间',
        dataIndex: 'withdrawApplyDate',
        render: (text: number) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '支付渠道 | 流水号 | 订单号',
        dataIndex: '',
      },
      {
        title: '提现状态',
        dataIndex: 'withdrawApplyStatus',
        render: (text: number) => {
          // @ts-ignore
          return reviewStatusList.find((d: any) => d.id === text).name;
        },
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        width: 200,
        dataIndex: 'withdrawApplyOuterId',
        render: (text: string, record: any) => {
          // 提现成功不需要显示操作按钮
          return (
            <Space size={16}>
              {[1].includes(record.withdrawApplyStatus) && (
                <>
                  <Popconfirm
                    title="确定要通过该申请吗?"
                    onConfirm={() => handlePass.run({ withdrawApplyOuterId: text })}
                  >
                    <a>通过</a>
                  </Popconfirm>
                  <Popconfirm
                    title="确定要拒绝该申请吗?"
                    onConfirm={() => handleDefeated.run({ withdrawApplyOuterId: text })}
                  >
                    <a>拒绝</a>
                  </Popconfirm>
                </>
              )}
              {[6].includes(record.withdrawApplyStatus) && (
                <Popconfirm
                  title="确定要退回该资金吗?"
                  onConfirm={() => {
                    handleRollbackFund.run({ withdrawApplyOuterId: text });
                  }}
                >
                  <a>退回资金</a>
                </Popconfirm>
              )}
            </Space>
          );
        },
      },
    ] as any;
  }, []);
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <Table
          scroll={{ x: columns.length * 150, y: 500 }}
          bordered
          columns={columns}
          rowKey="withdrawApplyOuterId"
          {...tableProps}
          pagination={{
            ...tableProps.pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          loading={tableProps.loading || handlePass.loading || handleDefeated.loading}
        />
      </div>
    </PageContainer>
  );
};

export default TableList;
