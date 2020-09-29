import React, { useImperativeHandle, useEffect, useMemo } from 'react';
import { Form, Input, Select, Radio, Checkbox } from 'antd';
import { useRequest } from 'ahooks';
import { StoreValue } from '../../store';
import MenusIcon from './MenusIcon';
import {
  authTypeList,
  findSysSubProductList,
  organizationList,
  getParentItem,
} from '@/services/authority';
interface PorpsValue {
  state: StoreValue;
  dispatch: React.Dispatch<any>;
}
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 6,
  },
};

const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};

const Detail = ({ state, dispatch }: PorpsValue, ref: any) => {
  const { currentNode, currentProduct, isEdit, authTree, isPage } = state;
  const [form] = Form.useForm();
  // 选择产品后先获取子产品
  useEffect(() => {
    if (currentProduct) {
      subProductList.run({ mainProductId: currentProduct.mainProductId });
    }
  }, [currentProduct]);
  useEffect(() => {
    if (currentNode) {
      if (!isEdit) {
        setAddParams();
      } else {
        setEditParams();
      }
    }
  }, [currentNode, isEdit]);
  // 添加走这里
  const setAddParams = () => {
    let parentId = currentNode.authFeaturesType === undefined ? -1 : currentNode.authFeaturesType;
    let values = {
      authParentFeaturesId: currentNode.authFeaturesName || currentNode.mainProductName,
      // 当前菜单类型 如果上级是页面 则当前只能是功能节点 如果不是页面 那就上级 +1
      authFeaturesType: currentNode.isPage === 1 ? 4 : parentId + 1,
      mainProductName: currentProduct.mainProductName || null,
      isPage: 0,
    };
    handleSetIsPage(false);
    form.setFieldsValue(values);
  };
  // 修改走这里
  const setEditParams = () => {
    if (currentNode && isEdit) {
      let item = getParentItem(authTree, currentNode.authParentFeaturesId);
      let values = {
        authParentFeaturesId:
          currentNode.authParentFeaturesId !== -1
            ? item.authFeaturesName
            : currentProduct.mainProductName,
        mainProductName: currentProduct.mainProductName || null,
        authFeaturesName: currentNode.authFeaturesName,
        authFeaturesType: currentNode.authFeaturesType,
        authFeaturesWord: currentNode.authFeaturesWord,
        mainProductId: currentNode.mainProductId,
        subProductId: isShowSubProductId ? currentNode.subProductId : null,
        belongBy: currentNode.belongBy,
        usedAfterExpiration: currentNode.usedAfterExpiration,
        isRequired: currentNode.isRequired,
        organizationArray: currentNode.organizationArray,
        frontLimit: currentNode.frontLimit,
        pagePath: currentNode.isPage === 1 ? currentNode.pagePath : null,
        menusIcon: isShowMenusIcon
          ? { uncheckIcon: currentNode.uncheckIcon, checkIcon: currentNode.checkIcon }
          : null,
        isPage: currentNode.isPage,
      };
      handleSetIsPage(currentNode.isPage === 1);
      form.setFieldsValue(values);
    }
  };

  useImperativeHandle(ref, () => {
    return {
      form: form,
    };
  });
  const subProductList = useRequest(findSysSubProductList, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data,
  });
  // 是否显示菜单图标选项
  const isShowMenusIcon = useMemo(() => {
    let bool1 =
      !isEdit &&
      [undefined, 1].includes(currentNode?.authFeaturesType) &&
      currentNode?.isPage !== 1;
    let bool2 = isEdit && [0, 2].includes(currentNode?.authFeaturesType);
    return bool1 || bool2;
  }, [currentNode, isEdit]);
  // 当前节点如果是功能或者是修改  禁止修改层级
  const isDisabledIsPage = useMemo(() => {
    return currentNode?.isPage === 1 || isEdit;
  }, [currentNode, isEdit]);
  // 是否显示页面路径选项
  const isShowPagePath = useMemo(() => {
    // let bool1 = currentNode?.authFeaturesType === 2 && isPage;
    // let bool2 = isEdit && currentNode?.authFeaturesType === 3 && isPage;
    return isPage;
  }, [isPage]);
  // 是否显示子关联产品
  const isShowSubProductId = useMemo(() => {
    let bool1 = currentNode?.authFeaturesType === undefined;
    let bool2 = isEdit && currentNode.authFeaturesType === 0;
    return bool1 || bool2;
  }, [currentNode, isEdit]);
  const handleSetIsPage = (value: boolean) => {
    dispatch({ type: 'setIsPage', value: value });
  };
  return (
    <Form form={form} {...layout}>
      <Form.Item
        name="authFeaturesName"
        label="权限名称"
        rules={[{ required: true, message: '请输入权限名称' }]}
      >
        <Input placeholder="请输入权限名称" />
      </Form.Item>
      <Form.Item
        name="authParentFeaturesId"
        label="父级权限"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Input disabled />
      </Form.Item>
      <Form.Item
        name="authFeaturesType"
        label="权限类别"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Select disabled>{renderOptions(authTypeList)}</Select>
      </Form.Item>
      {isShowMenusIcon && (
        <Form.Item
          name="menusIcon"
          label="菜单图标"
          rules={[{ required: true, message: '请选择' }]}
          wrapperCol={{ span: 12 }}
        >
          <MenusIcon />
        </Form.Item>
      )}
      {/* {isShowIsPage && ( */}
      <Form.Item
        name="isPage"
        label="是否页面"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 20 }}
      >
        <Radio.Group
          onChange={(e) => handleSetIsPage(!!e.target.value)}
          disabled={isDisabledIsPage}
        >
          <Radio value={1}>是</Radio>
          <Radio value={0}>否</Radio>
        </Radio.Group>
      </Form.Item>
      {/* )} */}
      {isShowPagePath && (
        <Form.Item name="pagePath" label="页面路径" rules={[{ required: true, message: '请输入' }]}>
          <Input placeholder="请输入页面路径" />
        </Form.Item>
      )}
      <Form.Item
        name="authFeaturesWord"
        label="识别码"
        rules={[{ required: true, message: '请输入' }]}
      >
        <Input placeholder="请输入识别码" />
      </Form.Item>
      <Form.Item
        name="mainProductName"
        label="所属产品"
        rules={[{ required: true, message: '请输入' }]}
      >
        <Input disabled />
      </Form.Item>
      {isShowSubProductId && (
        <Form.Item
          name="subProductId"
          label="关联子产品"
          rules={[{ required: true, message: '请选择' }]}
        >
          <Select placeholder="请选择关联的子产品">
            {renderOptions(subProductList.data, 'subProductId', 'subProductName')}
          </Select>
        </Form.Item>
      )}
      <Form.Item
        name="belongBy"
        label="应用场所"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 12 }}
      >
        <Radio.Group>
          <Radio value={0}>超管专属</Radio>
          <Radio value={1}>角色管理</Radio>
          <Radio value={2}>后端控制</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        name="organizationArray"
        label="适用组织"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 12 }}
      >
        <Checkbox.Group options={organizationList} />
      </Form.Item>
      <Form.Item
        name="usedAfterExpiration"
        label="服务过期禁用"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group>
          <Radio value={1}>禁用</Radio>
          <Radio value={0}>不禁用</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        name="isRequired"
        label="是否必选项"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group>
          <Radio value={1}>是</Radio>
          <Radio value={0}>否</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        name="frontLimit"
        label="前端禁止访问"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 20 }}
      >
        <Radio.Group>
          <Radio value={0}>否</Radio>
          <Radio value={1}>是</Radio>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
};

export default React.forwardRef(Detail);
