import React, { useEffect, useMemo } from 'react';
import { Form, Input, Row, Col, Button, Table, Space } from 'antd';
import { useRequest, useAntdTable } from 'ahooks';
import { StoreValue } from '../../../store';
import {
  findSysFrontPagePage,
  addSysAuthFeaturesPage,
  findSysAuthFeaturesPagePage,
} from '@/services/authority';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}

const TotalPageList = ({ state, dispatch }: PorpsValue, ref: any) => {
  const { currentNode, currentProduct, currentPageList } = state;
  const [form] = Form.useForm();
  // 表格
  const { tableProps, search, run, refresh } = useAntdTable(findSysFrontPagePage, {
    manual: true,
    defaultPageSize: 10,
    form,
    formatResult: (res) => {
      for (let item of res.list) {
        item.isDiscard = 0;
        if (currentPageList.find((d: any) => d.pageId === item.pageId)) {
          item.isDiscard = 2;
        }
      }
      return res;
    },
  });
  useEffect(() => {
    if (tableProps.dataSource.length > 0) {
      refresh();
    }
  }, [currentPageList]);
  const pageList = useRequest(findSysAuthFeaturesPagePage, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data.records,
    onSuccess: (res) => {
      dispatch({ type: 'setCurrentPageList', value: res });
    },
  });
  useEffect(() => {
    if (currentProduct && currentProduct.mainProductId) {
      run({ current: 1, pageSize: 10 });
    }
  }, [currentProduct]);

  const addPage = useRequest(addSysAuthFeaturesPage, {
    manual: true,
    onSuccess: () => {
      pageList.run({ authFeaturesId: currentNode.authFeaturesId });
    },
  });
  const columns = useMemo(() => {
    return [
      {
        title: '页面ID',
        dataIndex: 'pageId',
      },
      {
        title: '页面名称',
        dataIndex: 'pageName',
      },
      {
        title: '页面路径',
        dataIndex: 'pagePath',
      },
      {
        title: '操作',
        fixed: 'right',
        align: 'center',
        dataIndex: 'pageId',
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
    addPage.run({ pageId: id, authFeaturesId: currentNode.authFeaturesId });
  };
  return (
    <div>
      <Row className="api-dialog-header">
        <Col span={8}>待选页面列表</Col>
        <Col span={16} className="api-dialog-header-form-wrap">
          <Form layout="inline" form={form}>
            <Form.Item name="pageKey">
              <Input placeholder="请输入页面名称或路径" />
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
        rowKey="pageId"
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

export default TotalPageList;
