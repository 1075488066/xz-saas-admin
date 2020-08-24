import React, { useState, useRef } from 'react';
import { Select, Space, Button, Tree, Col, Row, Table } from 'antd';
import { useAntdTable } from 'ahooks';
import { post } from '@/utils/request';
import { PaginatedParams } from 'ahooks/lib/useAntdTable';
import { Result } from '@/services/notice';
import DetailDialog from './components/DetailDialog';

const getTableData = (
  { current, pageSize }: PaginatedParams[0],
  formData: Object,
): Promise<Result> => {
  return post('/notice/queryPageNoticeInfoList', {
    currentPage: current,
    pageSize,
    ...formData,
  }).then((res) => ({
    total: res.data.total,
    list: res.data.records,
  }));
};

const x = 3;
const y = 2;
const z = 1;
const gData: any[] = [];

const generateData = (_level: any, _preKey?: any, _tns?: any) => {
  const preKey = _preKey || '0';
  const tns = _tns || gData;

  const children = [];
  for (let i = 0; i < x; i += 1) {
    const key = `${preKey}-${i}`;
    tns.push({ title: key, key });
    if (i < y) {
      children.push(key);
    }
  }
  if (_level < 0) {
    return tns;
  }
  const level = _level - 1;
  children.forEach((key, index) => {
    tns[index].children = [];
    return generateData(level, key, tns[index].children);
  });
  return null;
};
generateData(z);

const Authority = () => {
  const [treeData, setGData] = useState(gData);
  const detailDialog = useRef<any>(null);

  // const [expandedKeys, setExpandedKeys] = useState(['0-0', '0-0-0', '0-0-0-0']);

  const onDragEnter = () => {
    // expandedKeys 需要受控时设置
    // this.setState({
    //   expandedKeys: info.expandedKeys,
    // });
  };

  const { tableProps } = useAntdTable(getTableData, {
    defaultPageSize: 10,
  });

  const onDrop = (info: any) => {
    const dropKey = info.node.props.eventKey;
    const dragKey = info.dragNode.props.eventKey;
    const dropPos = info.node.props.pos.split('-');
    const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1]);

    const loop = (data: any, key: any, callback: any) => {
      for (let i = 0; i < data.length; i++) {
        if (data[i].key === key) {
          return callback(data[i], i, data);
        }
        if (data[i].children) {
          loop(data[i].children, key, callback);
        }
      }
      return null;
    };
    const data = [...treeData];

    // Find dragObject
    let dragObj: any;
    loop(data, dragKey, (item: any, index: any, arr: any) => {
      arr.splice(index, 1);
      dragObj = item;
    });

    if (!info.dropToGap) {
      // Drop on the content
      loop(data, dropKey, (item: any) => {
        item.children = item.children || [];
        // where to insert 示例添加到尾部，可以是随意位置
        item.children.push(dragObj);
      });
    } else if (
      (info.node.props.children || []).length > 0 && // Has children
      info.node.props.expanded && // Is expanded
      dropPosition === 1 // On the bottom gap
    ) {
      loop(data, dropKey, (item: any) => {
        item.children = item.children || [];
        // where to insert 示例添加到头部，可以是随意位置
        item.children.unshift(dragObj);
      });
    } else {
      let ar: any;
      let i: any;
      loop(data, dropKey, (item: any, index: any, arr: any) => {
        ar = arr;
        i = index;
      });
      if (dropPosition === -1) {
        ar.splice(i, 0, dragObj);
      } else {
        ar.splice(i + 1, 0, dragObj);
      }
    }

    setGData(data);
  };

  const columns = [
    {
      title: '接口ID',
      dataIndex: 'sysProductId',
      key: 'sysProductId',
    },
    {
      title: '接口名称',
      dataIndex: 'storesysNoticeTitle',
      key: 'storesysNoticeTitle',
    },
    {
      title: '接口路径',
      dataIndex: 'storesysNoticeType',
      key: 'storesysNoticeType',
    },
    {
      title: '操作',
      fixed: 'right',
      render: () => {
        return (
          <Space size={16}>
            <a>配置</a>
            <a>编辑</a>
          </Space>
        );
      },
    },
  ] as any;

  const handleAdd = () => {
    detailDialog.current.open();
  };

  return (
    <>
      <Row>
        <Col span={8}>
          <Space size={16}>
            <Select>
              <Select.Option value="智慧零售">智慧零售</Select.Option>
            </Select>
            <Button type="primary" onClick={handleAdd}>
              新增
            </Button>
            <Button type="primary">删除</Button>
          </Space>
          <Tree
            className="draggable-tree"
            // defaultExpandedKeys={expandedKeys}
            defaultExpandAll
            draggable
            blockNode
            onDragEnter={onDragEnter}
            onDrop={onDrop}
            treeData={treeData}
            checkable
            showLine
          />
        </Col>
        <Col span={16} style={{ paddingLeft: 16 }}>
          <Button type="primary">绑定接口</Button>
          <Table columns={columns} {...tableProps} />
        </Col>
      </Row>
      <DetailDialog ref={detailDialog} />
    </>
  );
};

export default Authority;
