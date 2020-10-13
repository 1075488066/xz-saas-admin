import React, { useEffect, useMemo } from 'react';
import { Form, Input, Row, Col, Button, Table, Space } from 'antd';
import { useRequest, useAntdTable } from 'ahooks';
import { StoreValue } from '../../../store';
import {
  findSysAuthApiPage,
  addSysAuthFeaturesApiJoin,
  findSysAuthFeaturesApiJoinPage,
} from '@/services/authority';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}

const TotalApiList = ({ state, dispatch }: PorpsValue, ref: any) => {
  const { currentNode, currentProduct, currentApiList } = state;
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, run, refresh } = useAntdTable(findSysAuthApiPage, {
    manual: true,
    defaultPageSize: 10,
    form,
    formatResult: (res) => {
      for (let item of res.list) {
        if (currentApiList.find((d: any) => d.authApiId === item.authApiId)) {
          if (item.isDiscard === 0) {
            item.isDiscard = 2;
          }
        }
      }
      return res;
    },
  });
  useEffect(() => {
    if (tableProps.dataSource.length > 0) {
      refresh();
    }
  }, [currentApiList]);
  const apiList = useRequest(findSysAuthFeaturesApiJoinPage, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data.records,
    onSuccess: (res) => {
      dispatch({ type: 'setCurrentApiList', value: res });
    },
  });
  useEffect(() => {
    if (currentProduct && currentProduct.mainProductId) {
      run({ current: 1, pageSize: 10 });
    }
  }, [currentProduct]);

  const addApi = useRequest(addSysAuthFeaturesApiJoin, {
    manual: true,
    onSuccess: () => {
      apiList.run({ authFeaturesId: currentNode.authFeaturesId });
    },
  });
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
        title: '接口描述',
        dataIndex: 'remark',
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'authApiId',
        render: (text: number, record: any) => {
          return (
            <div className="">
              {record.isDiscard === 0 && (
                <Button
                  type="primary"
                  onClick={() => {
                    handleAdd(text);
                  }}
                >
                  选择
                </Button>
              )}
              {record.isDiscard === 1 && <span>禁用</span>}
              {record.isDiscard === 2 && <span>已选</span>}
            </div>
          );
        },
      },
    ] as any;
  }, []);
  const handleAdd = (id: number) => {
    addApi.run({ authApiId: id, authFeaturesId: currentNode.authFeaturesId });
  };
  return (
    <div>
      <Row className="api-dialog-header">
        <Col span={8}>待选接口列表</Col>
        <Col span={16} className="api-dialog-header-form-wrap">
          <Form layout="inline" form={form}>
            <Form.Item name="authApiName">
              <Input placeholder="请输入接口名称或路径" />
            </Form.Item>
            <Form.Item style={{ margin: `0 0 0 16px` }}>
              <Space size={16}>
                <Button type="primary" onClick={search.submit}>
                  查询
                </Button>
                <Button onClick={search.reset}>重置</Button>
              </Space>
            </Form.Item>
          </Form>
        </Col>
      </Row>
      <Table
        size="small"
        bordered
        columns={columns}
        rowKey="authApiId"
        {...tableProps}
        pagination={{
          ...tableProps.pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        loading={tableProps.loading}
        scroll={{ y: 500 }}
      />
    </div>
  );
};

export default TotalApiList;
