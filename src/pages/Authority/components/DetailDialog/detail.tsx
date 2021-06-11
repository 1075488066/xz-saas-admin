import React, {
  useImperativeHandle,
  useEffect,
  useMemo,
  useCallback,
  useState,
  useRef,
} from 'react';
import { Form, Input, Select, Radio, Checkbox } from 'antd';
import { useRequest } from 'ahooks';
import {
  authTypeList,
  findSysSubProductList,
  organizationList,
  getParentItem,
  findSysMainProductAppList,
} from '@/services/authority';
import { getIdentifier } from '@/utils/index';
import { PageListItem } from '@/services/pageList';
import { StoreValue } from '../../store';
import MenusIcon from './MenusIcon';
import SelectPageButton from './components/SelectPageButton';
import SelectJumpPageButton from './components/SelectJumpPageButton';
import useCurrentIsMainProduct from '../../hooks/useCurrentIsMainProduct';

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

interface SubProductInfo {
  subProductId: number;
  subProductWord: string;
}

const Detail = ({ state, dispatch }: PorpsValue, ref: any) => {
  const {
    currentNode,
    currentProduct,
    isEdit,
    authTree,
    isPage,
    isApp,
    isNoSet,
    noSetNode,
  } = state;
  const [form] = Form.useForm();
  const [subProductInfo, setSubProductInfo] = useState<SubProductInfo>({} as SubProductInfo);
  // 当前选中的是主产品
  const currentIsMainProduct = useCurrentIsMainProduct({ state, dispatch });
  const pageInfo = useRef<PageListItem>();
  const [authFeaturesType, setAuthFeaturesType] = useState<number>();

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

  // 页面前缀
  const pathInfo = useMemo(() => {
    // 一级菜单，需要等选择完关联子产品才能获取到
    if (currentIsMainProduct) {
      return {
        pathSubProductId: subProductInfo.subProductId,
        subProductWord: subProductInfo.subProductWord,
      };
    }
    // 修改
    if (isEdit) {
      return {
        pathSubProductId: currentNode.subProductId,
        subProductWord: currentNode.subProductWord,
      };
    }
    // 新增
    // 1、复用父级的pathSubProductId;
    return {
      pathSubProductId: currentNode.$parentNode?.subProductId || currentNode?.subProductId,
      subProductWord: currentNode.$parentNode?.subProductWord || currentNode?.subProductWord,
    };
  }, [isEdit, currentNode, subProductInfo, currentIsMainProduct]);

  const handleSelectPage = useCallback(
    (value: number, _pageInfo: PageListItem) => {
      pageInfo.current = _pageInfo;
      form.setFields([
        {
          name: 'pagePath',
          value: `${
            pathInfo.subProductWord ? `/${pathInfo.subProductWord.toLocaleLowerCase()}` : ''
          }${_pageInfo.pageconfigPath}`,
        },
      ]);
    },
    [form, pathInfo],
  );

  const handleSelectSubProduct = useCallback(
    (value) => {
      const subProduct = subProductList.data.find((it: any) => {
        return value === it.subProductId;
      });
      setSubProductInfo({
        subProductId: subProduct.subProductId,
        subProductWord: subProduct.subProductWord,
      });
      form.setFields([{ name: 'pathSubProductId', value: subProduct.subProductId }]);
      if (pageInfo.current) {
        handleSelectPage(pageInfo.current?.pageconfigDataId, pageInfo.current);
      }
    },
    [subProductList.data, form, handleSelectPage],
  );

  const handleSetIsPage = (value: number) => {
    dispatch({ type: 'setIsPage', value });
  };
  const handleSetIsApp = (value: boolean) => {
    dispatch({ type: 'setIsApp', value });
  };

  // 是否显示菜单图标选项
  const isShowMenusIcon = useMemo(() => {
    const bool1 =
      !isEdit &&
      [undefined, 1, 6].includes(currentNode?.authFeaturesType) &&
      currentNode.isPage !== 1;
    const bool2 = isEdit && [0, 2].includes(currentNode?.authFeaturesType);
    return bool1 || bool2;
  }, [currentNode, isEdit]);

  // 计算当前能展示的类型
  const calcAuthFeaturesType = useMemo(() => {
    let { authFeaturesType } = currentNode;
    if (authFeaturesType === undefined) {
      authFeaturesType = -1;
    }
    // 修改的话只展示当前类型
    if (isEdit) {
      return [authFeaturesType];
    }
    // 如果是页面的话 如果是三级菜单 则可选 功能 | 应用 否则就功能
    if (currentNode.isPage === 1) {
      if (authFeaturesType === 2) {
        return [6];
      }
      return [4];
    }
    // 如果是四级的话展示五级菜单
    if (authFeaturesType === 3) {
      return [5];
    }
    // 如果是五级 展示功能
    if (authFeaturesType === 5) {
      return [4];
    }
    // 如果是应用的话展示三级菜单
    if (authFeaturesType === 6) {
      return [2];
    }
    // 其他递增1
    return [authFeaturesType + 1];
  }, [currentNode, isEdit]);

  /** 编辑的时候并且有下级权限信息的时候无法编辑 */
  const isDisabledIsPage = useMemo(() => {
    return (
      isEdit &&
      currentNode.children &&
      currentNode.children.some((child: any) => {
        return !!child.authFeaturesId;
      })
    );
  }, [currentNode.children, isEdit]);

  // 是否显示页面路径选项
  const isShowPagePath = useMemo(() => {
    return isPage === 1;
  }, [isPage]);

  // 禁止选择关联子产品
  const disabledSubProductId = useMemo(() => {
    // 【新增一级菜单】【编辑一级菜单】
    if (
      (isEdit && currentNode.authFeaturesType === 0) ||
      currentNode?.authFeaturesType === undefined
    ) {
      return false;
    }
    return true;
  }, [currentNode, isEdit]);

  // 是否关联应用
  const isShowProductAppId = useMemo(() => {
    return (
      isApp ||
      currentNode.productAppId ||
      (currentNode.$parentNode && currentNode.$parentNode.productAppId)
    );
  }, [isApp, currentNode]);

  // 权限类别列表
  const filterAuthTypeList = useMemo(() => {
    return authTypeList.filter((d) => calcAuthFeaturesType.includes(d.id));
  }, [calcAuthFeaturesType]);

  // 选择产品后先获取子产品
  useEffect(() => {
    if (currentProduct) {
      subProductList.run({ mainProductId: currentProduct.mainProductId });
      productAppList.run({ mainProductId: currentProduct.mainProductId });
    }
  }, [currentProduct]);

  // 添加走这里
  const setAddParams = () => {
    const values = {
      authFeaturesName: isNoSet ? noSetNode.pageconfigFuncName : '',
      authParentFeaturesId: currentNode.authFeaturesName || currentNode.mainProductName,
      pathSubProductId: currentNode.subProductId,
      // 当前菜单类型
      authFeaturesType: calcAuthFeaturesType[0],
      mainProductName: currentProduct.mainProductName || null,
      isPage: 0,
      belongBy: currentNode.belongBy || null,
      organizationArray: currentNode.organizationArray || null,
      subProductId: currentNode.subProductId || null,
      productAppId: currentNode.productAppId || null,
    };
    handleSetIsPage(0);
    handleSetIsApp(values.authFeaturesType === 6);
    setAuthFeaturesType(values.authFeaturesType);
    form.setFieldsValue(values);
  };

  // 修改走这里
  const setEditParams = () => {
    if (currentNode && isEdit) {
      const item = getParentItem(authTree, currentNode.authParentFeaturesId);
      const values = {
        authParentFeaturesId:
          currentNode.authParentFeaturesId !== -1
            ? item.authFeaturesName
            : currentProduct.mainProductName,
        mainProductName: currentProduct.mainProductName || null,
        pathSubProductId: currentNode.pathSubProductId || currentNode.subProductId,
        pageconfigDataId: currentNode.pageconfigDataId,
        linkFeaturesId: currentNode.linkFeaturesId,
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
        enableEnv: currentNode.enableEnv || 0,
      };
      handleSetIsPage(currentNode.isPage);
      handleSetIsApp(currentNode.authFeaturesType === 6);
      setAuthFeaturesType(currentNode.authFeaturesType);
      form.setFieldsValue(values);
    }
  };

  useEffect(() => {
    if (currentNode) {
      if (!isEdit) {
        setAddParams();
      } else {
        setEditParams();
      }
    }
  }, [currentNode, isEdit]);

  useImperativeHandle(ref, () => {
    return {
      form,
    };
  });

  // 随机识别码
  const formatAuthFeaturesWord = () => {
    form.setFieldsValue({ authFeaturesWord: getIdentifier() });
  };

  /** 禁止选择权限类别 */
  const disabledAuthFeaturesType = useMemo(() => {
    return isNoSet || currentNode.pageconfigFuncId;
  }, [currentNode.pageconfigFuncId, isNoSet]);

  return (
    <Form
      form={form}
      {...layout}
      initialValues={{
        enableEnv: 0,
      }}
    >
      <Form.Item
        name="authFeaturesName"
        label="权限名称"
        rules={[{ required: true, message: '请输入权限名称' }]}
      >
        <Input placeholder="请输入权限名称" maxLength={40} />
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
        <Select onChange={(e) => handleSetIsApp(e === 6)} disabled={disabledAuthFeaturesType}>
          {renderOptions(filterAuthTypeList)}
        </Select>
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

      <Form.Item
        name="isPage"
        label="是否页面"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 20 }}
      >
        <Radio.Group onChange={(e) => handleSetIsPage(e.target.value)} disabled={isDisabledIsPage}>
          <Radio value={0}>否</Radio>
          <Radio value={1}>是</Radio>
          <Radio value={2}>跳转页面</Radio>
        </Radio.Group>
      </Form.Item>

      {isPage === 1 && (
        <Form.Item label="选择页面" required wrapperCol={{ span: 20 }}>
          <Input.Group compact>
            {!!pathInfo.pathSubProductId && (
              <Form.Item name="pathSubProductId" noStyle valuePropName="checked">
                <Checkbox value={pathInfo.pathSubProductId} disabled style={{ lineHeight: '32px' }}>
                  {pathInfo.subProductWord}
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
                subProductId={pathInfo.pathSubProductId}
                pageconfigDataName={isEdit ? currentNode.pageconfigDataName : null}
                onChange={handleSelectPage}
              />
            </Form.Item>
          </Input.Group>
        </Form.Item>
      )}

      {isPage === 2 && (
        <Form.Item
          name="linkFeaturesId"
          label="选择跳转"
          rules={[{ required: true, message: '请选择' }]}
          wrapperCol={{ span: 20 }}
        >
          <SelectJumpPageButton
            jumpPageName={isEdit ? currentNode.jumpPageName : null}
            mainProductId={currentProduct.mainProductId}
            currentAuthFeaturesId={!isNoSet ? currentNode.authFeaturesId : null}
          />
        </Form.Item>
      )}

      {isShowPagePath && (
        <Form.Item name="pagePath" label="页面路径" rules={[{ required: true, message: '请输入' }]}>
          <Input placeholder="请输入页面路径" disabled />
        </Form.Item>
      )}
      <Form.Item
        label={<span className="form-item-required">识别码</span>}
        wrapperCol={{ span: 16 }}
      >
        <Form.Item
          name="authFeaturesWord"
          label="识别码"
          rules={[{ required: true, message: '请输入' }]}
          noStyle
        >
          <Input placeholder="请输入识别码" style={{ width: 228 }} maxLength={40} />
        </Form.Item>
        <span
          style={{ color: '#ff6a00', marginLeft: 16, cursor: 'pointer' }}
          onClick={() => {
            formatAuthFeaturesWord();
          }}
        >
          生成识别码
        </span>
      </Form.Item>
      <Form.Item
        name="mainProductName"
        label="所属产品"
        rules={[{ required: true, message: '请输入' }]}
        hidden={isPage === 2 && authFeaturesType !== 4}
      >
        <Input disabled />
      </Form.Item>
      <Form.Item
        name="subProductId"
        label="关联子产品"
        rules={[{ required: true, message: '请选择' }]}
        hidden={isPage === 2 && authFeaturesType !== 4}
      >
        <Select
          disabled={disabledSubProductId}
          placeholder="请选择关联的子产品"
          onChange={handleSelectSubProduct}
        >
          {renderOptions(subProductList.data, 'subProductId', 'subProductName')}
        </Select>
      </Form.Item>
      {/* 选择跳转页面 && 不是功能 */}
      {!(isPage === 2 && authFeaturesType !== 4) && (
        <>
          {isShowProductAppId && (
            <Form.Item
              name="productAppId"
              label="关联应用"
              rules={[{ required: true, message: '请选择' }]}
            >
              <Select placeholder="请选择关联的应用" disabled={!isApp}>
                {renderOptions(productAppList.data, 'mainProductAppId', 'mainProductAppName')}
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
            label="前端控制"
            rules={[{ required: true, message: '请选择' }]}
            wrapperCol={{ span: 20 }}
          >
            <Radio.Group>
              <Radio value={1}>禁止访问</Radio>
              <Radio value={0}>无</Radio>
            </Radio.Group>
          </Form.Item>
        </>
      )}
      <Form.Item
        name="enableEnv"
        label="生效环境"
        rules={[{ required: true, message: '请选择' }]}
        wrapperCol={{ span: 20 }}
      >
        <Radio.Group>
          <Radio value={0}>测试环境</Radio>
          <Radio value={1}>生产环境</Radio>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
};

export default React.forwardRef(Detail);
