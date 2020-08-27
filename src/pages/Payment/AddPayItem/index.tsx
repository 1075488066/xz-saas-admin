import React, { useEffect, useState } from 'react';
import { Select, Input, Form, Radio, Button, Upload, Row, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import GoodsSpecs from './components/GoodsSpecs';
import SkuTable from './components/SkuTable';
import { get, post } from '@/utils/request';
import { getUniqueId } from '@/utils/utils';
import './index.less';
import { history } from 'umi';

const radioStyle = {
  display: 'block',
  height: '30px',
  lineHeight: '30px',
};
const layout = {
  labelCol: {
    span: 3,
  },
};
const AddPayItem = ({ location: { state } }) => {
  const [form] = Form.useForm();
  // 付费项类型
  const [paidItemType, setPaidItemType] = useState(0);
  // 获取子产品列表
  const [childProductList0, setChildProductList0] = useState([]);
  const [childProductList1, setChildProductList1] = useState([]);
  // 设置前置项数据源
  const [frontList, setFrontList] = useState<any>([]);
  // 当前已创建的规格
  const [specList, setSpecList] = useState<any>([]);
  // sku列表
  const [tableData, setTableData] = useState<any>([]);
  // 当前已创建的规格名列表
  const [specNames, setSpecNames] = useState<any>([]);

  // 当选择关联子产品/应用后，前置项要重新选择
  /**
   *
   * @param mainProductId 类型id
   * @param initData  当类型id为2、来编辑时，要对前置项做赋值处理
   */
  const getFrontList = async (mainProductId: number | string, initData?: any) => {
    const api = '/system/sysPaidItem/findPaidItemDependentList';
    let { data } = await get(api, { mainProductId });
    data = [
      {
        type: -1,
        paidItemDependent: -1,
        paidItemDependentName: '无前置项',
      },
      ...data,
    ];
    data.forEach((item: any) => {
      item.selfId = getUniqueId();
    });
    setFrontList(data);
    // 说明是编辑
    if (initData) {
      const { paidItemDependent, paidItemDependentType } = initData;
      const targetItem = data.filter(
        (item: any) =>
          item.paidItemDependent === paidItemDependent && item.type === paidItemDependentType,
      );
      const { selfId } = targetItem[0];
      form.setFieldsValue({ selfId });
    }
  };

  //付费项类型改变
  const onRadioChange = (e: any) => {
    const paidItemType = e.target.value;
    setPaidItemType(paidItemType);
    form.setFieldsValue({ correlationId: '', selfId: '', mainProductId: '' });
    if (paidItemType === 2) {
      getFrontList('');
      form.setFieldsValue({ mainProductId: '' });
    }
  };

  // 当关联子产品/应用改变
  const onChildSelectChange = (id: any) => {
    if (id !== undefined) {
      getFrontList(id);
      form.setFieldsValue({ selfId: '' });
      if (paidItemType === 0) {
        const { mainProductId } = childProductList0.filter(
          (item: any) => item.subProductId === id,
        )[0];
        form.setFieldsValue({ mainProductId });
      } else {
        const { mainProductId } = childProductList1.filter(
          (item: any) => item.mainProductAppId === id,
        )[0];
        form.setFieldsValue({ mainProductId });
      }
    }
  };
  const handleGoodsSpecsChange = (list: any) => {
    console.log('付费项规格', list);
    setSpecList(list);
  };

  const renderOptions = (list: any, id: any, name: any) => {
    return list.map((item: any, index: number) => {
      return (
        <Select.Option key={index} value={item[id]}>
          {item[name]}
        </Select.Option>
      );
    });
  };

  /**
   * 校验数据
   * @param {*} item
   */
  const checkSpecNames = () => {
    for (let item of specList) {
      if (!item.name.value) {
        message.warning('有未填写的规格名!');
        return false;
      }
      if (item.child.length === 0) {
        message.warning('有未填写规格值!');
        return false;
      }
    }
    return true;
  };

  /**
   * 整理数据
   * @param {*} values
   */
  const onFinish = (values: any): any => {
    if (paidItemType === 0 || paidItemType === 1) {
      // 检查上面的新增规格是否有未填项
      if (!checkSpecNames()) {
        return;
      }

      // 检查用户是否添加了规格
      const objKeys = Object.keys(tableData[0]);
      if (tableData.length === 1 && objKeys.length === 4) {
        message.warning('请添加规格');
        return;
      }

      // 检查表格内容是否正确
      let sysPaidItemDetails = [];
      for (let item of tableData) {
        if (!item.price) {
          message.warning('有未填写的价格!');
          return false;
        }
        sysPaidItemDetails.push({
          paidItemDetailPirce: item.price,
          isEnable: Number(item.isChecked),
          sysPaidItemDetailAttrJoins: specNames.map((d: any) => ({
            attrValueId: item[d.label].value,
          })),
        });
      }
      values.sysPaidItemDetails = sysPaidItemDetails;
    }

    // 给values加上paidItemDependentType
    const { selfId } = values;
    const { type, paidItemDependent } = frontList.filter((item: any) => item.selfId === selfId)[0];
    values.paidItemDependentType = type === undefined ? -1 : type;
    values.paidItemDependent = paidItemDependent;

    // 以后有个upload组件要换掉下面的代码
    values.paidItemIcon = 'http://paidItemIcon';
    console.log('values', values);
    console.log('tableData', tableData);
    console.log('specNames', specNames);
    onSubmit(values);
  };
  const onSubmit = async (params: any) => {
    if (state?.paidItemId) {
      // 编辑
      params.paidItemAttrId = state.paidItemId;
      const api = '/system/sysPaidItemAttr/updateSysPaidItemAttr';
      await post(api, params);
      message.success('编辑成功!');
    } else {
      // 新增
      const api = '/system/sysPaidItem/addSysPaidItem';
      await post(api, params);
      message.success('添加成功!');
    }
    history.push('/payment/payItem');
  };
  // wlz付费项类型为0
  const getChildProductList0 = async () => {
    const api = '/system/sysSubProduct/findSysSubProductList';
    const { data } = await get(api);
    setChildProductList0(data);
  };
  // wlz付费项类型为1
  const getChildProductList1 = async () => {
    const api = '/system/sysMainProductApp/findSysMainProductAppList';
    const { data } = await get(api);
    setChildProductList1(data);
  };
  // wlz当前置项改变时
  const onFrontChange = (value: any) => {
    if (paidItemType === 2 && value !== undefined) {
      const { mainProductId } = frontList.filter((item: any) => item.selfId === value)[0];
      form.setFieldsValue({ mainProductId });
    } else if (paidItemType === 2 && value === undefined) {
      form.setFieldsValue({ mainProductId: '' });
    }
  };
  const handleSkuTableChange = (list: any, names: any) => {
    setTableData(list);
    setSpecNames(names);
    console.log('setTableData', list);
  };

  const getInitInfoById = async () => {
    const api = '/system/sysPaidItem/findSysPaidItemById';
    const { data } = await get(api, { paidItemId: state.paidItemId });
    const { paidItemType, correlationId, sysPaidItemDetails } = data;
    form.setFieldsValue(data);
    setPaidItemType(paidItemType);
    getFrontList(paidItemType === 2 ? '' : correlationId, data);
    console.log(123, data);

    if (paidItemType === 0 || paidItemType === 1) {
      // setSpecNames
      const specNames2: any = sysPaidItemDetails[0].sysPaidItemDetailAttrJoins.map((i) => {
        return {
          key: i.paidItemAttrId,
          label: i.paidItemAttrName,
          value: i.paidItemAttrId,
        };
      });
      // console.log('specNames2===', specNames2);
      setSpecNames(specNames2);

      //setSpecList
      const specList2 = specNames2.map((item) => {
        const { value } = item;
        const spec = {};
        spec.name = item;
        spec.key = getUniqueId('spec');
        spec.id = spec.key;
        spec.child = [];
        sysPaidItemDetails.forEach((i) => {
          const obj = i.sysPaidItemDetailAttrJoins.filter((d) => d.paidItemAttrId === value)[0];
          const isExist = spec.child.find((s) => s.value === obj.attrValueId);
          if (!isExist) {
            spec.child.push({
              key: obj.attrValueId,
              // label: '88',
              value: obj.attrValueId,
            });
          }
        });
        return spec;
      });
      // console.log('specList2=====', specList2);
      setSpecList(specList2);

      // setTableData
      const arr22: any = [];
      sysPaidItemDetails.forEach((item) => {
        const obj = {
          id: getUniqueId('sku_'),
          isChecked: item.isEnable,
          price: item.paidItemDetailPirce,
        };
        item.sysPaidItemDetailAttrJoins.forEach((i) => {
          obj[i.paidItemAttrName] = {
            key: i.attrValueId,
            label: i.attrValue,
            value: i.attrValueId,
          };
        });
        arr22.push(obj);
      });
      // console.log('111=====', arr22);
      setTableData(arr22);
    }
  };

  useEffect(() => {
    getChildProductList0();
    getChildProductList1();
    console.log('999tableData==>', tableData);
  }, []);

  useEffect(() => {
    if (state) {
      // 编辑
      getInitInfoById();
    }
  }, [state]);
  return (
    <div>
      <Form
        {...layout}
        form={form}
        onFinish={onFinish}
        initialValues={{ paidItemType: 0, paidItemChooseType: 0 }}
        scrollToFirstError
      >
        <Form.Item
          name="paidItemType"
          label="付费项类型"
          rules={[{ required: true, message: '请输入应用名称' }]}
        >
          <Radio.Group onChange={onRadioChange}>
            <Radio style={radioStyle} value={0}>
              子产品
            </Radio>
            <Radio style={radioStyle} value={1}>
              应用
            </Radio>
            <Radio style={radioStyle} value={2}>
              数量付费类型
            </Radio>
          </Radio.Group>
        </Form.Item>
        {paidItemType === 0 || paidItemType === 1 ? (
          <Form.Item
            label="关联子产品/应用"
            name="correlationId"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Select style={{ width: 240 }} allowClear onChange={onChildSelectChange}>
              {renderOptions(
                [childProductList0, childProductList1][paidItemType],
                ['subProductId', 'mainProductAppId'][paidItemType],
                ['subProductName', 'mainProductAppName'][paidItemType],
              )}
            </Select>
          </Form.Item>
        ) : (
          <Form.Item
            label="类型选择"
            name="paidItemCountType"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Select style={{ width: 240 }} allowClear placeholder="请选择">
              <Select.Option value={0} key="0">
                网店
              </Select.Option>
              <Select.Option value={1} key="1">
                POS
              </Select.Option>
              <Select.Option value={2} key="2">
                SCRM
              </Select.Option>
            </Select>
          </Form.Item>
        )}
        <Form.Item
          label="付费项名称"
          name="paidItemName"
          rules={[{ required: true, message: '请输入付费项名称' }]}
        >
          <Input style={{ width: 240 }} />
        </Form.Item>
        <Form.Item
          label="付费项图标"
          name="paidItemIcon"
          rules={[{ required: true, message: '请上传付费项图标' }]}
          valuePropName="fileList"
        >
          <Upload
            name="avatar"
            listType="picture-card"
            className="avatar-uploader"
            showUploadList={false}
            action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
          >
            <div>
              <PlusOutlined />
              <div>Upload</div>
            </div>
          </Upload>
        </Form.Item>
        <Form.Item
          label="前置项"
          name="selfId"
          rules={[{ required: true, message: '请选择前置项' }]}
        >
          <Select style={{ width: 240 }} allowClear onChange={onFrontChange}>
            {renderOptions(frontList, 'selfId', 'paidItemDependentName')}
          </Select>
        </Form.Item>
        <Form.Item label="所属产品" name="mainProductId">
          <Select style={{ width: 240 }} allowClear disabled>
            {renderOptions(
              [childProductList0, childProductList1, frontList][paidItemType],
              'mainProductId',
              'mainProductName',
            )}
          </Select>
        </Form.Item>
        {paidItemType === 0 || paidItemType === 1 ? (
          <>
            <Form.Item
              label="选购设置"
              name="paidItemChooseType"
              rules={[{ required: true, message: '请选择付费项规格' }]}
            >
              <Radio.Group>
                <Radio style={radioStyle} value={0}>
                  可选
                </Radio>
                <Radio style={radioStyle} value={1}>
                  必选
                </Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              label={<div className="item-required">付费项规格</div>}
              labelCol={{
                lg: 3,
                xs: 6,
              }}
              wrapperCol={{ lg: 21, xs: 18 }}
            >
              <Row style={{ width: '100%' }}>
                <GoodsSpecs onChange={handleGoodsSpecsChange} value={specList} />
                <SkuTable
                  specList={specList}
                  onChange={handleSkuTableChange}
                  tableData2={tableData}
                  specNames2={specNames}
                />
              </Row>
            </Form.Item>

            <Form.Item label="付费项详情" name="paidItemDetail">
              <Input.TextArea />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              label="数量单位"
              name="paidItemCountUnit"
              rules={[{ required: true, message: '请选择' }]}
            >
              <Select style={{ width: 240 }} allowClear placeholder="请选择">
                <Select.Option value={0} key="0">
                  个
                </Select.Option>
                <Select.Option value={1} key="1">
                  家
                </Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              label="单价"
              name="paidItemCountUnitPirce"
              rules={[{ required: true, message: '请选择' }]}
            >
              <Input type="number" addonAfter={'/个'} style={{ width: 240 }} />
            </Form.Item>
          </>
        )}
      </Form>
      <div className="btn-wrap">
        <Space size={24}>
          <Button>取消</Button>
          <Button type="primary" onClick={() => form.submit()}>
            确定
          </Button>
        </Space>
      </div>
    </div>
  );
};
export default AddPayItem;
