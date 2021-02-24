import React, { useEffect, useMemo } from 'react';
import { Form, Input, Select, Radio, Checkbox, Empty } from 'antd';
import { useRequest } from 'ahooks';
import {
  authTypeList,
  findSysSubProductList,
  organizationList,
  getParentItem,
  findSysMainProductAppList,
} from '@/services/authority';
import MenusIcon from '../DetailDialog/MenusIcon';
import { StoreValue } from '../../store';
import SelectPageButton from '../DetailDialog/components/SelectPageButton';
import SelectJumpPageButton from '../DetailDialog/components/SelectJumpPageButton';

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

const AuthDetail = ({ state, dispatch }: PorpsValue, ref: any) => {
  const { currentNode, currentProduct, authTree } = state;
  const [form] = Form.useForm();

  const isShowMenusIcon = useMemo(() => {
    return [0, 2].includes(currentNode?.authFeaturesType);
  }, [currentNode]);
  const isShowPagePath = useMemo(() => {
    return currentNode?.isPage === 1;
  }, [currentNode]);
  const isShowSubProductId = useMemo(() => {
    return currentNode?.authFeaturesType === 0;
  }, [currentNode]);
  // 是否关联应用
  const isShowAppList = useMemo(() => {
    return currentNode?.productAppId;
  }, [currentNode]);

  // 修改走这里
  const setEditParams = () => {
    if (currentNode) {
      const item = getParentItem(authTree, currentNode.authParentFeaturesId);
      const values = {
        authParentFeaturesId:
          currentNode.authParentFeaturesId !== -1
            ? item.authFeaturesName
            : currentProduct.mainProductName,
        mainProductName: currentProduct.mainProductName || null,
        authFeaturesName: currentNode.authFeaturesName,
        authFeaturesType: currentNode.authFeaturesType,
        authFeaturesWord: currentNode.authFeaturesWord,
        mainProductId: currentNode.mainProductId,
        subProductId: currentNode.subProductId,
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
        productAppId: currentNode.productAppId,
        pathSubProductId: currentNode.pathSubProductId,
        enableEnv: currentNode.enableEnv || 0,
      };
      form.setFieldsValue(values);
    }
  };

  const subProductList = useRequest(findSysSubProductList, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data,
  });
  const productAppList = useRequest(findSysMainProductAppList, {
    manual: true,
    initialData: [],
    formatResult: (res) => res.data,
  });

  // 选择产品后先获取子产品
  useEffect(() => {
    if (currentProduct) {
      subProductList.run({ mainProductId: currentProduct.mainProductId });
      productAppList.run({ mainProductId: currentProduct.mainProductId });
    }
  }, [currentProduct]);

  useEffect(() => {
    if (currentNode?.authParentFeaturesId) {
      setEditParams();
    }
  }, [currentNode]);

  return (
    <div className="auth-detail-scrollView">
      {currentNode?.authParentFeaturesId ? (
        <Form form={form} {...layout}>
          <Form.Item
            name="authFeaturesName"
            label="权限名称"
            rules={[{ required: true, message: '请输入权限名称' }]}
          >
            <Input placeholder="请输入权限名称" disabled maxLength={40} />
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
              <MenusIcon disabled />
            </Form.Item>
          )}
          <Form.Item
            name="isPage"
            label="是否页面"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Radio.Group disabled>
              <Radio value={0}>否</Radio>
              <Radio value={1}>是</Radio>
              <Radio value={2}>跳转页面</Radio>
            </Radio.Group>
          </Form.Item>
          {currentNode.isPage === 1 && (
            <Form.Item label="选择页面" required wrapperCol={{ span: 20 }}>
              <Input.Group compact>
                {!!currentNode.pathSubProductId && (
                  <Form.Item name="pathSubProductId" noStyle valuePropName="checked">
                    <Checkbox
                      value={currentNode.pathSubProductId}
                      disabled
                      style={{ lineHeight: '32px' }}
                    >
                      {currentNode.subProductWord}
                    </Checkbox>
                  </Form.Item>
                )}
                <Form.Item
                  label="选择页面"
                  name="pageconfigDataId"
                  noStyle
                  rules={[{ required: true, message: '请选择' }]}
                >
                  <SelectPageButton
                    mainProductId={currentProduct.mainProductId}
                    disabled
                    pageconfigDataName={currentNode.pageconfigDataName}
                  />
                </Form.Item>
              </Input.Group>
            </Form.Item>
          )}
          {currentNode.isPage === 2 && (
            <Form.Item
              name="linkFeaturesId"
              label="选择跳转"
              rules={[{ required: true, message: '请选择' }]}
              wrapperCol={{ span: 20 }}
            >
              <SelectJumpPageButton
                disabled
                jumpPageName={currentNode.jumpPageName}
                mainProductId={currentProduct.mainProductId}
              />
            </Form.Item>
          )}
          {isShowPagePath && (
            <Form.Item
              name="pagePath"
              label="页面路径"
              rules={[{ required: true, message: '请输入' }]}
            >
              <Input placeholder="请输入页面路径" disabled />
            </Form.Item>
          )}
          <Form.Item
            name="authFeaturesWord"
            label="识别码"
            rules={[{ required: true, message: '请输入' }]}
          >
            <Input disabled maxLength={40} />
          </Form.Item>
          <Form.Item
            name="mainProductName"
            label="所属产品"
            rules={[{ required: true, message: '请输入' }]}
          >
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="subProductId"
            label="关联子产品"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Select placeholder="请选择关联的子产品" disabled>
              {renderOptions(subProductList.data, 'subProductId', 'subProductName')}
            </Select>
          </Form.Item>
          {isShowAppList && (
            <Form.Item
              name="productAppId"
              label="关联应用"
              rules={[{ required: true, message: '请选择' }]}
            >
              <Select placeholder="请选择关联的应用" disabled>
                {renderOptions(productAppList.data, 'mainProductAppId', 'mainProductAppName')}
              </Select>
            </Form.Item>
          )}
          <Form.Item
            name="belongBy"
            label="应用场所"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Radio.Group disabled>
              <Radio value={0}>超管专属</Radio>
              <Radio value={1}>角色管理</Radio>
              <Radio value={2}>后端控制</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="organizationArray"
            label="适用组织"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Checkbox.Group options={organizationList} disabled />
          </Form.Item>
          <Form.Item
            name="usedAfterExpiration"
            label="服务过期禁用"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Radio.Group disabled>
              <Radio value={1}>禁用</Radio>
              <Radio value={0}>不禁用</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="isRequired"
            label="是否必选项"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Radio.Group disabled>
              <Radio value={1}>是</Radio>
              <Radio value={0}>否</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="frontLimit"
            label="前端控制"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Radio.Group disabled>
              <Radio value={1}>禁止访问</Radio>
              <Radio value={0}>无</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="enableEnv"
            label="生效环境"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Radio.Group disabled>
              <Radio value={0}>测试环境</Radio>
              <Radio value={1}>生产环境</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </div>
  );
};

export default AuthDetail;
