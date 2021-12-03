import React, { useEffect, useState } from 'react';
import { Select, Input, Form, Radio, Button, Row, Space, message, Cascader } from 'antd';
import UploadTool from '@/components/UploadImage';
import SkuTable from './components/SkuTable';
import RichText from './components/RichText';
import { get, post } from '@/utils/request';
import { getUniqueId } from '@/utils/utils';
import './index.less';
import { useRequest } from 'ahooks';
import { history } from 'umi';
import GoodsSpecs from './components/GoodsSpecs';
import { getSysMultiProduct } from './api';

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

const renderOptions = (list: any, id: any, name: any) => {
  return list.map((item: any, index: number) => {
    return (
      <Select.Option key={index} value={item[id]}>
        {item[name]}
      </Select.Option>
    );
  });
};
const AddPayItem = ({ location: { state } }) => {
  const [form] = Form.useForm();
  // 付费项类型
  const [paidItemType, setPaidItemType] = useState(0);
  // 获取子产品列表
  const [childProductList0, setChildProductList0] = useState([]);
  // 获取应用列表
  const [childProductList1, setChildProductList1] = useState([]);
  // 设置前置项数据源
  const [frontList, setFrontList] = useState<any>([]);
  // 当前已创建的规格
  const [specList, setSpecList] = useState<any>([]);
  // sku列表
  const [tableData, setTableData] = useState<any>([]);
  // 当前已创建的规格名列表
  const [specNames, setSpecNames] = useState<any>([]);
  // 前置项级联数据
  const [cascader, setCascader] = useState<any>([]);
  // 前置项级联数据
  const [unitIndex, setUnitIndex] = useState<number>(0);
  const [dataIsLoad, setDataIsLoad] = useState<boolean>(false);

  // 当选择关联子产品/应用后，前置项要重新选择
  /**
   * @param initData  当类型id为2、来编辑时，要对前置项做赋值处理
   */
  const getFrontList = async (initData?: any) => {
    const api = '/saasoperation/sysPaidItem/findPaidItemDependentList';
    const { data } = await get(api);
    data.forEach((item: any) => {
      item.selfId = getUniqueId();
    });
    setFrontList(data);
    setCascader([
      {
        paidItemDependentName: '子产品',
        selfId: 0,
        children: data.filter((i) => i.type === 0),
      },
      {
        paidItemDependentName: '应用',
        selfId: 1,
        children: data.filter((i) => i.type === 1),
      },
    ]);
    // 有第二个参数,说明是编辑
    if (initData) {
      const { paidItemDependent, paidItemDependentType } = initData;
      const targetItem = data.filter(
        (item: any) =>
          item.paidItemDependent === paidItemDependent && item.type === paidItemDependentType,
      );
      if (targetItem.length) {
        const { selfId } = targetItem[0];
        form.setFieldsValue({ selfId: [paidItemDependentType, selfId] });
      } else {
        form.setFieldsValue({ selfId: [paidItemDependentType] });
      }
    }
  };

  // 付费项类型改变
  const onRadioChange = (e: any) => {
    const paidItemType = e.target.value;
    setPaidItemType(paidItemType);
    form.setFieldsValue({
      correlationId: '',
      selfId: [],
      mainProductId: '',
      paidItemName: '',
      paidItemIcon: '',
    });
    if (paidItemType === 2) {
      getFrontList();
    }
  };

  // 当关联子产品/应用改变
  const onChildSelectChange = (id: any) => {
    if (id !== undefined) {
      // form.setFieldsValue({ selfId: [] });
      if (paidItemType === 0) {
        var { mainProductId, subProductIcon, subProductName } = childProductList0.filter(
          (item: any) => item.subProductId === id,
        )[0];
      } else if (paidItemType === 1) {
        var { mainProductId, subProductIcon, mainProductAppName } = childProductList1.filter(
          (item: any) => item.mainProductAppId === id,
        )[0];
      } else {
        var {
          mainProductId,
          multiProductIcon: subProductIcon,
          multiProductName,
        } = sysMultiProduct.data.filter((item: any) => item.multiProductId === id)[0];
      }
      form.setFieldsValue({
        mainProductId,
        paidItemName: [subProductName, mainProductAppName, multiProductName][paidItemType],
        paidItemIcon: subProductIcon ? [subProductIcon] : [],
      });
    }
  };
  /**
   * 笛卡尔积
   * @param {*} array
   */
  const calcDescartes = (array: any) => {
    if (array.length <= 1) return array[0] || [];
    return [].reduce.call(array, (col, set) => {
      const res = [];
      col.forEach((c) => {
        if (set.length === 0) {
          const t = [].concat(Array.isArray(c) ? c : [c]);
          t.push('');
          res.push(t);
        } else {
          set.forEach((s) => {
            const t = [].concat(Array.isArray(c) ? c : [c]);
            t.push(s);
            res.push(t);
          });
        }
      });
      return res;
    });
  };

  const handleGoodsSpecsChange = (specList: any) => {
    setSpecList(specList);

    const newList = [];
    const names: any = [];
    for (const item of specList) {
      if (item.name && item.child.length > 0) {
        newList.push(item.child.map((d: any) => d));
        names.push(item.name);
      }
    }

    setSpecNames(names);
    const calcDescartesData = calcDescartes(newList);
    const tableList = [];
    const basicInfo = {
      price: '', // 标准价
      isChecked: true, // 是否可用
    };
    // 如果没有规格 创建一个默认规格
    if (calcDescartesData.length > 0) {
      calcDescartesData.forEach((item: any) => {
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
          id,
          ...basicInfo,

          ...other,
        });
      });
    } else {
      const id = getUniqueId('sku_');
      tableList.push({
        key: id,
        id,
        ...basicInfo,
      });
    }
    setTableData(tableList);
  };

  /**
   * 校验数据
   * @param {*} item
   */
  const checkSpecNames = () => {
    for (const item of specList) {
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
      // const objKeys = Object.keys(tableData[0]);
      // if (tableData.length === 1 && objKeys.length === 4) {
      //   message.warning('请添加规格');
      //   return;
      // }

      // 检查表格内容是否正确
      const sysPaidItemDetails = [];
      for (const item of tableData) {
        if ((item.price === null || item.price === undefined) && item.isChecked) {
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
    if (selfId && selfId.length) {
      const { paidItemDependent } = frontList.filter((item: any) => item.selfId === selfId[1])[0];
      values.paidItemDependentType = selfId[0];
      values.paidItemDependent = paidItemDependent;
    }
    onSubmit(values);
  };
  const onSubmit = async (params: any) => {
    params.paidItemIcon = params.paidItemIcon?.[0];
    if (state?.paidItemId) {
      // 编辑
      params.paidItemId = state.paidItemId;
      const api = '/saasoperation/sysPaidItem/updateSysPaidItem';
      await post(api, params);
      message.success('编辑成功!');
    } else {
      // 新增
      const api = '/saasoperation/sysPaidItem/addSysPaidItem';
      await post(api, params);
      message.success('添加成功!');
    }
    history.push('/payment/payItem');
  };
  // wlz付费项类型为0
  const getChildProductList0 = async () => {
    const api = '/saasoperation/sysSubProduct/findSysSubProductList';
    const { data } = await get(api);
    setChildProductList0(data);
  };
  // wlz付费项类型为1
  const getChildProductList1 = async () => {
    const api = '/saasoperation/sysMainProductApp/findSysMainProductAppList';
    const { data } = await get(api);
    setChildProductList1(data);
  };
  // wlz付费项类型为2
  const sysMultiProduct = useRequest(getSysMultiProduct);

  // wlz当前置项改变时
  // const onFrontChange = (value: any) => {
  //   if (value.length == 2) {
  //     const { mainProductId } = frontList.filter((item: any) => item.selfId === value[1])[0];
  //     form.setFieldsValue({ mainProductId });
  //   } else {
  //     form.setFieldsValue({ mainProductId: '' });
  //   }
  // };

  /**
   * 编辑初始
   */
  const getInitInfoById = async () => {
    const api = '/saasoperation/sysPaidItem/findSysPaidItemById';
    const { data } = await get(api, { paidItemId: state.paidItemId });
    setDataIsLoad(true);
    form.setFieldsValue({ ...data, paidItemIcon: data.paidItemIcon ? [data.paidItemIcon] : [] });
    const { paidItemType, sysPaidItemDetails, paidItemCountUnit } = data;
    setPaidItemType(paidItemType);
    setUnitIndex(paidItemCountUnit);

    if (paidItemType === 0 || paidItemType === 1) {
      // setSpecNames
      const specNames2: any = sysPaidItemDetails[0].sysPaidItemDetailAttrJoins.map((i) => {
        return {
          key: i.paidItemAttrId,
          label: i.paidItemAttrName,
          value: i.paidItemAttrId,
        };
      });

      setSpecNames(specNames2);

      // setSpecList
      const specList2 = specNames2.map((item: any) => {
        const { value } = item;
        const spec: any = {};
        spec.name = item;
        spec.key = getUniqueId('spec');
        spec.id = spec.key;
        spec.child = [];
        sysPaidItemDetails.forEach((i: any) => {
          const obj = i.sysPaidItemDetailAttrJoins.filter(
            (d: any) => d.paidItemAttrId === value,
          )[0];
          const isExist = spec.child.find((s: any) => s.value === obj.attrValueId);
          if (!isExist) {
            spec.child.push({
              key: obj.attrValueId,
              label: obj.attrValue,
              value: obj.attrValueId,
            });
          }
        });
        return spec;
      });
      setSpecList(specList2);

      // setTableDat
      const arr22: any = [];
      sysPaidItemDetails.forEach((item: any) => {
        const obj = {
          id: getUniqueId('sku_'),
          isChecked: item.isEnable,
          price: item.paidItemDetailPirce,
        };
        item.sysPaidItemDetailAttrJoins.forEach((i: any) => {
          obj[i.paidItemAttrName] = {
            key: i.attrValueId,
            label: i.attrValue,
            value: i.attrValueId,
          };
        });
        arr22.push(obj);
      });

      setTableData(arr22);
    } else {
      getFrontList(data);
    }
  };

  const handleUnitChange = (value: number) => {
    setUnitIndex(value);
  };

  useEffect(() => {
    getChildProductList0();
    getChildProductList1();
  }, []);

  useEffect(() => {
    if (state) {
      // 编辑
      getInitInfoById();
    } else {
      setDataIsLoad(true);
    }
  }, [state]);
  return (
    <div>
      <Form
        {...layout}
        form={form}
        onFinish={onFinish}
        initialValues={{ paidItemType: 0, paidItemChooseType: 0, paidItemIcon: [] }}
        scrollToFirstError
      >
        <Form.Item
          name="paidItemType"
          label="付费项类型"
          rules={[{ required: true, message: '请输入应用名称' }]}
        >
          <Radio.Group onChange={onRadioChange} disabled={Boolean(state)}>
            <Radio style={radioStyle} value={0}>
              子产品
            </Radio>
            <Radio style={radioStyle} value={1}>
              应用
            </Radio>
            <Radio style={radioStyle} value={2}>
              数量付费类型
            </Radio>
            <Radio style={radioStyle} value={3}>
              服务
            </Radio>
          </Radio.Group>
        </Form.Item>
        {[0, 1, 2].indexOf(paidItemType) > -1 ? (
          <Form.Item
            label={['关联子产品', '关联应用', '数字产品'][paidItemType]}
            name="correlationId"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Select style={{ width: 240 }} onChange={onChildSelectChange}>
              {renderOptions(
                [childProductList0, childProductList1, sysMultiProduct.data][paidItemType],
                ['subProductId', 'mainProductAppId', 'multiProductId'][paidItemType],
                ['subProductName', 'mainProductAppName', 'multiProductName'][paidItemType],
              )}
            </Select>
          </Form.Item>
        ) : null}

        <Form.Item
          label="付费项名称"
          name="paidItemName"
          rules={[{ required: true, message: '请输入付费项名称' }]}
        >
          <Input style={{ width: 240 }} maxLength={20} />
        </Form.Item>
        <Form.Item
          label="付费项图标"
          name="paidItemIcon"
          rules={[{ required: true, message: '请上传付费项图标' }]}
        >
          <UploadTool maxLength={1} />
        </Form.Item>
        {/* {paidItemType === 2 ? (
          <Form.Item
            label="前置项"
            name="selfId"
            rules={[{ required: true, message: '请选择前置项' }]}
          >
            <Cascader
              allowClear
              changeOnSelect
              style={{ width: 240 }}
              fieldNames={{ label: 'paidItemDependentName', value: 'selfId', children: 'children' }}
              options={cascader}
              onChange={onFrontChange}
              placeholder="请选择"
            />
          </Form.Item>
        ) : null} */}
        {[0, 1, 2].indexOf(paidItemType) > -1 ? (
          <Form.Item label="所属产品" name="mainProductId">
            <Select style={{ width: 240 }} allowClear disabled>
              {renderOptions(
                [childProductList0, childProductList1, frontList][paidItemType],
                'mainProductId',
                'mainProductName',
              )}
            </Select>
          </Form.Item>
        ) : null}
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
                <SkuTable tableData={tableData} setTableData={setTableData} specNames={specNames} />
              </Row>
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              label="数量单位"
              name="paidItemCountUnit"
              rules={[{ required: paidItemType === 2, message: '请选择' }]}
            >
              <Select
                style={{ width: 240 }}
                allowClear
                placeholder="请选择"
                onChange={handleUnitChange}
              >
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
              rules={[{ required: paidItemType === 2, message: '请选择' }]}
            >
              <Input
                type="number"
                addonAfter={`/${['个', '家'][unitIndex || 0]}`}
                style={{ width: 240 }}
              />
            </Form.Item>
          </>
        )}

        {paidItemType !== 2 ? (
          <>
            <Form.Item label="付费项描述" name="paidItemIntro">
              <Input.TextArea maxLength={255} />
            </Form.Item>
            <Form.Item label="付费项详情" name="paidItemDetail">
              {dataIsLoad && <RichText />}
            </Form.Item>
          </>
        ) : null}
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
