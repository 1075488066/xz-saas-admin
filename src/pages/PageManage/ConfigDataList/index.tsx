import React, { useCallback } from 'react';
import { Table, Form, Button, Popover, Tag, message } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { history } from 'umi';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import moment from 'moment';
import { useAntdTable, useRequest } from 'ahooks';
import {
  selectPageDataListForTable,
  updatePageDataInfo,
  ConfigDataItem,
  ConfigDataQueryFrom,
  DiffData,
  IsEnableEnum,
  FlagEnum,
} from '@/services/configData';
import QueryFrom from './components/QueryForm';

/** 生成差异字符串 */
const genDiffStr = (list: DiffData[], color: string) => {
  return list.map((it) => {
    return (
      <Tag color={color} key={it.pageconfigDataWord}>
        {it.pageconfigDataName}({it.pageconfigDataWord})
      </Tag>
    );
  });
};

const TableList = () => {
  const [form] = Form.useForm<ConfigDataQueryFrom>();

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
      /** 重新加载数据 */
      selectPageDataListRes.refresh();
    },
  });

  /** 切换 */
  const handleTaggle = useCallback(
    (record: ConfigDataItem) => {
      updatePageDataInfoRes.run({
        dataVerId: record.pageconfigDataVerId,
      });
    },
    [updatePageDataInfoRes],
  );

  /** 前往添加 */
  const handleGoAdd = useCallback(() => {
    history.push('/pageManage/configDataDetail');
  }, []);

  const columns: ColumnsType<ConfigDataItem> = [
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
        /** 添加的页面列表 */
        const addPageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 0 && it.pageconfigDataType === 1,
        );
        /** 更新的页面列表 */
        const updatePageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 1 && it.pageconfigDataType === 1,
        );
        /** 删除的页面列表 */
        const delPageList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 2 && it.pageconfigDataType === 1,
        );
        /** 添加的功能列表 */
        const addFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 0 && it.pageconfigDataType === 2,
        );
        /** 更新的功能列表 */
        const updateFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 1 && it.pageconfigDataType === 2,
        );
        /** 删除的功能列表 */
        const delFuncList = diffDataList.filter(
          (it) => it.pageconfigDataVerDifferentType === 2 && it.pageconfigDataType === 2,
        );

        return (
          <div>
            {!!addPageList.length && (
              <Popover content={genDiffStr(addPageList, 'blue')}>
                <Tag color="blue">新增{addPageList.length}个页面</Tag>
              </Popover>
            )}
            {!!updatePageList.length && (
              <Popover content={genDiffStr(updatePageList, 'gold')}>
                <Tag color="gold">修改{updatePageList.length}个页面</Tag>
              </Popover>
            )}
            {!!delPageList.length && (
              <Popover content={genDiffStr(delPageList, 'red')}>
                <Tag color="red">删除{delPageList.length}个页面</Tag>
              </Popover>
            )}
            {!!addFuncList.length && (
              <Popover content={genDiffStr(addFuncList, 'blue')}>
                <Tag color="blue">新增{addFuncList.length}个功能</Tag>
              </Popover>
            )}
            {!!updateFuncList.length && (
              <Popover content={genDiffStr(updateFuncList, 'gold')}>
                <Tag color="gold">修改{updateFuncList.length}个功能</Tag>
              </Popover>
            )}
            {!!delFuncList.length && (
              <Popover content={genDiffStr(delFuncList, 'red')}>
                <Tag color="red">删除{delFuncList.length}个功能</Tag>
              </Popover>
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
            disabled={record.flag !== FlagEnum.YES}
            type="primary"
            onClick={() => handleTaggle(record)}
          >
            切换
          </Button>
        );
      },
    },
  ];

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
