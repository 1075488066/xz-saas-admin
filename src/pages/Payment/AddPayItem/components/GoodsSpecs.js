/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo } from 'react';
import { Col, Button, Table, Popconfirm, message } from 'antd';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import SelectSpec from './SelectSpec';
import SelectSku from './SelectSku';
import DragableBodyRow from './DragableBodyRow';
import { getUniqueId } from '@/utils/index';
//自定义Table内部
const components = {
  body: {
    row: DragableBodyRow,
  },
};
const GoodsSpecs = ({ onChange }) => {
  // 当前已创建的规格
  const [specList, setSpecList] = useState([]);
  useEffect(() => {
    onChange(specList);
  }, [specList]);
  /**
   * 添加规格列
   */
  const addSpecRow = () => {
    let id = getUniqueId('spec_');
    if (specList.length >= 5) {
      return message.warning('最多添加5个规格!');
    }
    let newList = [
      ...specList,
      {
        key: id,
        id: id,
        name: { value: '', label: '' },
        child: [],
      },
    ];
    setSpecList(newList);
  };
  /**
   * 删除规格列
   * @param {*} id	规格列id
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deleteSpec = (id) => {
    let newList = specList.filter((d) => d.id !== id);
    setSpecList(newList);
  };
  /**
   * 添加|修改规格名称
   * @param {*} e		名称
   * @param {*} id	规格列id
   */
  const specChange = (e, id) => {
    let newList = [...specList];
    if (newList.filter((d) => d.name.value === e.value).length > 0) {
      return message.warning('请勿重复添加');
    }
    for (let item of newList) {
      if (item.id === id) {
        item.name = e;
        item.child = [];
        break;
      }
    }
    setSpecList(newList);
  };
  /**
   * 添加|修改规格值
   * @param {*} e		名称
   * @param {*} id	规格列id
   */
  const skuChange = (e, id) => {
    let newList = [...specList];
    for (let item of newList) {
      if (item.id === id) {
        item.child = e;
        break;
      }
    }
    setSpecList(newList);
  };
  /**
   * 拖拽赋值
   * @param {*} dragIndex
   * @param {*} hoverIndex
   */
  const moveRow = (dragIndex, hoverIndex) => {
    let newList = [...specList];
    let current = newList[dragIndex];
    newList[dragIndex] = newList[hoverIndex];
    newList[hoverIndex] = current;
    setSpecList(newList);
  };
  /**
   * 生成规格Columns
   */
  const goodSkuColumns = useMemo(() => {
    return [
      {
        title: '规格名称',
        dataIndex: 'name',
        align: 'center',
        width: 200,
        render: (text, record) => {
          return <SelectSpec value={text} onChange={(e) => specChange(e, record.id)}></SelectSpec>;
        },
      },
      {
        title: '规格值',
        align: 'center',
        dataIndex: 'attrList',
        render: (text, record, index) => {
          return (
            <SelectSku
              value={record.child}
              specId={record.name.value}
              onChange={(e) => skuChange(e, record.id)}
            ></SelectSku>
          );
        },
      },
      {
        title: '操作',
        width: 80,
        key: 'key',
        align: 'center',
        render: (text, record, index) => {
          return (
            <Popconfirm
              placement="top"
              title="是否删除此规格?"
              onConfirm={() => {
                // if (record.child.length > 0)
                //   return message.warning('请先清空规格值再进行删除~');
                deleteSpec(record.id);
              }}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="primary"
                size="small"
                // disabled={record.child.length > 0}
              >
                删除
              </Button>
            </Popconfirm>
          );
        },
      },
    ];
  }, [deleteSpec, skuChange, specChange]);

  return (
    <Col span={20}>
      {specList.length > 0 && (
        <DndProvider backend={HTML5Backend}>
          <Table
            style={{ marginBottom: 20 }}
            columns={goodSkuColumns}
            dataSource={specList}
            bordered
            size="small"
            pagination={false}
            components={components}
            onRow={(record, index) => ({
              index,
              moveRow: moveRow,
            })}
          ></Table>
        </DndProvider>
      )}
      <Button style={{ marginBottom: 20 }} onClick={addSpecRow}>
        新增规格
      </Button>
    </Col>
  );
};
export default GoodsSpecs;
