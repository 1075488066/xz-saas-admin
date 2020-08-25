import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Col, Table, Input, InputNumber, Select, Checkbox } from 'antd';
import { getUniqueId } from '@/utils/index';
import SyncInput from './SyncInput';
import { get } from '@/utils/request';
import api from '../api';
import { useDebounceFn } from 'ahooks';
const { Option } = Select;
const SkuTable = ({ specList, onChange }) => {
  // 当前已创建的规格名列表
  const [specNames, setSpecNames] = useState([]);
  // sku列表
  const [tableData, setTableData] = useState([]);
  // 当前已创建的规格
  const [stockUnit, setStockUnit] = useState([]);
  useEffect(() => {
    generateTableData();
  }, [specList]);
  useEffect(() => {
    // getStockUnit();
  }, []);
  useEffect(() => {
    onChange(tableData, specNames);
  }, [onChange, specNames, tableData]);
  /**
   * 获取计量单位
   */
  const getStockUnit = async () => {
    const { data } = await get(api.getStockUnit);
    setStockUnit(data);
  };
  /**
   * 渲染下拉选择
   */
  const renderOptions = useCallback((list, id, name) => {
    return list.map((d, i) => {
      return (
        <Option value={d[id]} key={d[id]}>
          {d[name]}
        </Option>
      );
    });
  }, []);
  /**
   * 生成表格可渲染数据
   */
  const generateTableData = () => {
    let newList = [];
    let names = [];
    for (let item of specList) {
      if (item.name && item.child.length > 0) {
        newList.push(item.child.map((d) => d));
        names.push(item.name);
      }
    }
    setSpecNames(names);
    const calcDescartesData = calcDescartes(newList);
    let tableList = [];
    let basicInfo = {
      singleProductThirdCode: '', //第三方编号
      price: '', //标准价
      cost_price: '', // 成本价
      num: 0, //库存
      weight: '', //重量
      volume: '', //体积
      isChecked: true, // 是否可用
    };
    // 如果没有规格 创建一个默认规格
    if (calcDescartesData.length > 0) {
      for (let item of calcDescartesData) {
        let other = {};
        if (Array.isArray(item)) {
          item.map((d, i) => {
            other[names[i].label] = d;
          });
        } else {
          other = {
            [names[0].label]: item,
          };
        }
        const id = getUniqueId('sku_');
        tableList.push({
          key: id,
          id: id,
          ...basicInfo,
          ...other,
        });
      }
    } else {
      const id = getUniqueId('sku_');
      tableList.push({
        key: id,
        id: id,
        ...basicInfo,
      });
    }
    setTableData(tableList);
  };
  /**
   * 笛卡尔积
   * @param {*} array
   */
  const calcDescartes = (array) => {
    if (array.length <= 1) return array[0] || [];
    return [].reduce.call(array, (col, set) => {
      let res = [];
      col.forEach((c) => {
        if (set.length === 0) {
          let t = [].concat(Array.isArray(c) ? c : [c]);
          t.push('');
          res.push(t);
        } else {
          set.forEach((s) => {
            let t = [].concat(Array.isArray(c) ? c : [c]);
            t.push(s);
            res.push(t);
          });
        }
      });
      return res;
    });
  };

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
            placeholder={'单品第三方编号'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'singleProductThirdCode'}
          ></SyncInput>
        ),
        dataIndex: 'singleProductThirdCode',
        align: 'center',
        width: 150,
        render: (text, record, index) => {
          return (
            <Input
              value={text}
              onChange={(e) =>
                handleChangeValue(e.target.value, record.id, 'singleProductThirdCode')
              }
              maxLength={30}
              style={{ width: 100 }}
              disabled={!record.isChecked}
            />
          );
        },
      },
      {
        title: (
          <SyncInput
            placeholder={'成本价'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'cost_price'}
            isPrice
          ></SyncInput>
        ),
        dataIndex: 'cost_price',
        align: 'center',
        width: 150,
        render: (text, record, index) => {
          return (
            <InputNumber
              value={text}
              onChange={(e) => handleChangeValue(e, record.id, 'cost_price')}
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
        title: (
          <SyncInput
            placeholder={'*标准价'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'price'}
            isPrice
          ></SyncInput>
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
        title: (
          <SyncInput
            placeholder={'重量(kg)'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'weight'}
            isNumber
            precision={3}
          ></SyncInput>
        ),
        dataIndex: 'weight',
        align: 'center',
        width: 150,
        render: (text, record, index) => {
          return (
            <InputNumber
              value={text}
              onChange={(e) => handleChangeValue(e, record.id, 'weight')}
              maxLength={8}
              style={{ width: 100 }}
              min={0.001}
              max={999999}
              precision={3}
              disabled={!record.isChecked}
            />
          );
        },
      },
      {
        title: (
          <SyncInput
            placeholder={'体积(m³)'}
            handleSyncChangeValue={handleSyncChangeValue.run}
            colType={'volume'}
            isNumber
            precision={3}
          ></SyncInput>
        ),
        dataIndex: 'volume',
        align: 'center',
        width: 150,
        render: (text, record, index) => {
          return (
            <InputNumber
              value={text}
              onChange={(e) => handleChangeValue(e, record.id, 'volume')}
              maxLength={8}
              style={{ width: 100 }}
              min={0.001}
              max={999999}
              precision={3}
              disabled={!record.isChecked}
            />
          );
        },
      },
      {
        title: '是否可用',
        dataIndex: 'key',
        align: 'center',
        fixed: 'right',
        width: 150,
        render: (text, record) => {
          return (
            <Checkbox
              disabled={tableData.length <= 1}
              checked={record.isChecked}
              onChange={(value) => handleChangeValue(!record.isChecked, record.id, 'isChecked')}
            ></Checkbox>
          );
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    handleSyncChangeValue.run,
    stockUnit,
    specNames,
    handleChangeValue,
    renderOptions,
    tableData.length,
  ]);
  return (
    <Col span={24}>
      {tableData.length > 0 && (
        <Table
          width={'100%'}
          columns={renderColumns}
          dataSource={tableData}
          bordered
          size="small"
          scroll={{
            x: renderColumns.length * 150,
            y: 500,
          }}
          pagination={false}
        ></Table>
      )}
    </Col>
  );
};
export default SkuTable;
