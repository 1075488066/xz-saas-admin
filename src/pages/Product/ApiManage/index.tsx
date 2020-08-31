import React, { useMemo, useRef, useState } from 'react';
import { Table, Space, Form, Popconfirm, message } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useAntdTable, useRequest } from 'ahooks';
import QueryFrom from './components/QueryForm';
import ModalAdd from './components/ModalAdd';
import {
  findSysMainProductPage,
  deleteSysMainProduct,
  TableListItem,
  handleStop,
} from '@/services/apiManage';
import moment from 'moment';

const ApiManage = () => {
  const [form] = Form.useForm();
  const modalAdd: any = useRef();
  const [apiId, setApiId] = useState();
  // 表格
  const { tableProps, search } = useAntdTable(findSysMainProductPage, {
    defaultPageSize: 10,
    form,
  });
  // 删除
  const handleDel = useRequest(deleteSysMainProduct, {
    manual: true,
    onSuccess: () => {
      message.success('删除成功!');
      search.submit();
    },
  });
  // 停用启用
  const handleToggleStop = useRequest(handleStop, {
    manual: true,
    onSuccess: () => {
      message.success('操作成功!');
      search.submit();
    },
  });

  const handleAdd = (authApiId: number | undefined) => {
    modalAdd.current.open();
    setApiId(authApiId);
  };

  const columns = useMemo(() => {
    return [
      {
        title: '接口名称',
        dataIndex: 'authApiName',
      },
      {
        title: '接口路径',
        dataIndex: 'authApiPath',
      },
      {
        title: '接口版本',
        dataIndex: 'authApiVer',
      },
      {
        title: '所属产品',
        dataIndex: 'mainProductName',
      },
      {
        title: '类型',
        dataIndex: 'authApiType',
        render: (type: number) => {
          return type === 0 ? '内部鉴权' : '开放API';
        },
      },
      {
        title: '接口备注',
        dataIndex: 'remark',
      },
      {
        title: '操作人',
        dataIndex: 'operUserName',
      },
      {
        title: '更新时间',
        dataIndex: 'updateDate',
        render: (time: number) => moment(time).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'authApiId',
        render: (text: number, record: TableListItem) => {
          return (
            <Space size={16}>
              <a onClick={() => handleAdd(text)}>编辑</a>
              <Popconfirm
                title={`确定要${record.isDiscard === 0 ? '停用' : '启用'}吗？`}
                onConfirm={() =>
                  handleToggleStop.run({ authApiId: text, isDiscard: +!record.isDiscard })
                }
              >
                <a>{record.isDiscard === 0 ? '停用' : '启用'}</a>
              </Popconfirm>
              <Popconfirm
                title="确定要删除吗?"
                onConfirm={() => handleDel.run({ authApiId: text })}
              >
                <a>删除</a>
              </Popconfirm>
            </Space>
          );
        },
      },
    ] as any;
  }, []);
  return (
    <PageContainer>
      <QueryFrom form={form} search={search} handleAdd={handleAdd} />
      <div style={{ background: '#ffffff', padding: 16 }}>
        <Table {...tableProps} columns={columns} rowKey="authApiId" />
      </div>
      <ModalAdd ref={modalAdd} authApiId={apiId} search={search} />
    </PageContainer>
  );
};

export default ApiManage;
