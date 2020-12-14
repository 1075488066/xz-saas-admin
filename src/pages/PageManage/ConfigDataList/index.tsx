import React, { useCallback } from 'react';
import { Table, Form, Button, Tooltip, Tag, message } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { history } from 'umi';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import moment from 'moment';
import { useAntdTable, useRequest } from 'ahooks';
import {
  selectPageDataListForTable,
  TableListItem,
  TableQueryFrom,
  DiffData,
  IsEnableEnum,
  updatePageDataInfo,
} from '@/services/configData';
import QueryFrom from './components/QueryForm';

const genDiffStr = (list: DiffData[]) => {
  return list.map((it) => {
    return `${it.pageconfigDataName}(${it.pageconfigDataWord});`;
  });
};

const TableList = () => {
  const [form] = Form.useForm<TableQueryFrom>();

  // 表格
  const selectPageDataListRes = useAntdTable(selectPageDataListForTable, {
    defaultPageSize: 10,
    form,
  });

  // 切换
  const updatePageDataInfoRes = useRequest(updatePageDataInfo, {
    manual: true,
    onSuccess: () => {
      message.success('切换成功!');
      // 重新加载数据
      selectPageDataListRes.search.submit();
    },
  });

  const handleTaggle = useCallback((record: TableListItem) => {
    updatePageDataInfoRes.run({
      dataVerId: record.pageconfigDataVerId,
    });
  }, []);

  const columns: ColumnsType<TableListItem> = [
    {
      title: '数据文件名',
      dataIndex: 'pageconfigDataName',
    },
    {
      title: '版本',
      dataIndex: 'pageconfigDataVerNumber',
    },
    {
      title: '所属产品',
      dataIndex: 'mainProductName',
    },
    {
      title: '提交时间',
      dataIndex: 'createDate',
      render: (createDate) => {
        return moment(createDate).format('YYYY-MM-DD HH:mm:ss');
      },
    },
    {
      title: '内容比对',
      dataIndex: 'diffDataList',
      render: (diffDataList: DiffData[]) => {
        const addPageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 0 && it.pageconfigDataType === 1,
        );
        const updatePageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 1 && it.pageconfigDataType === 1,
        );
        const delPageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 2 && it.pageconfigDataType === 1,
        );
        const addFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 0 && it.pageconfigDataType === 2,
        );
        const updateFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 1 && it.pageconfigDataType === 2,
        );
        const delFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 2 && it.pageconfigDataType === 1,
        );

        return (
          <div>
            {!!addPageList.length && (
              <Tooltip placement="top" title={genDiffStr(addPageList)}>
                <Tag color="blue">新增{addPageList.length}个页面</Tag>
              </Tooltip>
            )}
            {!!updatePageList.length && (
              <Tooltip placement="top" title={genDiffStr(updatePageList)}>
                <Tag color="gold">修改{updatePageList.length}个页面</Tag>
              </Tooltip>
            )}
            {!!delPageList.length && (
              <Tooltip placement="top" title={genDiffStr(delPageList)}>
                <Tag color="red">删除{delPageList.length}个页面</Tag>
              </Tooltip>
            )}
            {!!addFuncList.length && (
              <Tooltip placement="top" title={genDiffStr(addFuncList)}>
                <Tag color="blue">新增{addFuncList.length}个功能</Tag>
              </Tooltip>
            )}
            {!!updateFuncList.length && (
              <Tooltip placement="top" title={genDiffStr(updateFuncList)}>
                <Tag color="gold">修改{updateFuncList.length}个功能</Tag>
              </Tooltip>
            )}
            {!!delFuncList.length && (
              <Tooltip placement="top" title={genDiffStr(delFuncList)}>
                <Tag color="red">删除{delFuncList.length}个功能</Tag>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: '操作',
      render: (text, record, index) => {
        return record.isEnable === IsEnableEnum.Yes ? (
          <Button type="link">使用中</Button>
        ) : (
          <Button
            disabled={!(index === 0 && record.isEnable === IsEnableEnum.No)}
            type="primary"
            onClick={() => handleTaggle(record)}
          >
            切换
          </Button>
        );
      },
    },
  ];

  const handleGoAdd = useCallback(() => {
    history.push('/pageManage/configDataDetail');
  }, []);

  return (
    <PageContainer>
      <QueryFrom form={form} search={selectPageDataListRes.search} />

      <div style={{ background: '#ffffff', padding: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleGoAdd}>
            新增数据文件
          </Button>
        </div>
        <Table
          columns={columns}
          rowKey="pageconfigDataVerId"
          {...selectPageDataListRes.tableProps}
          pagination={{
            ...selectPageDataListRes.tableProps.pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </div>
    </PageContainer>
  );
};

export default TableList;
