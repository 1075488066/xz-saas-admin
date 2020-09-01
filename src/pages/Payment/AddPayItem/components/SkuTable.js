import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Col, Table, Input, InputNumber, Select, Checkbox } from 'antd';
import { getUniqueId } from '@/utils/utils';
import SyncInput from './SyncInput';
import { get } from '@/utils/request';
import api from '../api';
import { useDebounceFn } from 'ahooks';
const { Option } = Select;
const SkuTable = ({ tableData, setTableData, specNames }) => {
  /**
   * 同步所有sku
   * @param {String} e 值
   * @param {String} type 字段类型
   */
  const handleSyncChangeValue = useDebounceFn((e, type) => {
    let newList = [...tableData];
    for (let item of newList) {
      if (item.isChecked) {
        item[type] = e;
      }
    }

    setTableData(newList);
  }, 300);
  /**
   * 修改单条sku信息
   * @param {String} value 修改的值
   * @param {String} id 当前条的id
   * @param {String} type 字段类型
   */
  const handleChangeValue = (value, id, type) => {
    let newList = [...tableData];
    for (let item of newList) {
      if (item.id === id) {
        item[type] = value;
      }
    }
    setTableData(newList);
  };

  /**
   * 生成表格Columns
   */
  const renderColumns = useMemo(() => {
    let columns = [];
    for (let item of specNames) {
      columns.push({
        title: item.label,
        dataIndex: [item.label],
        align: 'center',
        width: 150,
        render: (text) => {
          return text ? text.label : '';
        },
      });
    }
    return [
      ...columns,
      {
        title: '单品编号',
        dataIndex: 'id',
        align: 'center',
        render: (text) => {
          return <span className="goods-code">自动生成</span>;
        },
      },
      {
        title: (
          <SyncInput
            placeholder={'价格'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'price'}
            isPrice
          />
        ),
        dataIndex: 'price',
        align: 'center',
        width: 150,
        render: (text, record, index) => {
          return (
            <InputNumber
              value={text}
              onChange={(e) => handleChangeValue(e, record.id, 'price')}
              maxLength={8}
              style={{ width: 100 }}
              precision={2}
              min={0.01}
              max={999999}
              disabled={!record.isChecked}
            />
          );
        },
      },
      {
        title: '是否可用',
        align: 'center',
        width: 150,
        render: (text, record) => {
          return (
            <Checkbox
              value={record.isChecked}
              checked={record.isChecked}
              onChange={() => handleChangeValue(!record.isChecked, record.id, 'isChecked')}
            />
          );
        },
      },
    ];
  }, [handleSyncChangeValue.run, specNames, handleChangeValue]);
  return (
    <Col span={24}>
      {tableData.length > 0 && (
        <Table
          width="100%"
          columns={renderColumns}
          rowKey="id"
          dataSource={tableData}
          bordered
          size="small"
          pagination={false}
        />
      )}
    </Col>
  );
};
export default SkuTable;
