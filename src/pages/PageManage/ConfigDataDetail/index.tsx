import React, { useCallback, useState, useMemo } from 'react';
import { useHistory } from 'umi';
import { Form, Input, InputNumber, Button, message, Card } from 'antd';
import { useRequest } from 'ahooks';
import type {
  ConfigDataFormValues,
  SelectLatePageDataRes,
  PageData,
  FuncData,
  ConfigData,
  DiffData,
} from '@/services/configData';
import { selectLatePageData, addPageConfigData } from '@/services/configData';
import MainProductListSelect from '@/components/MainProductListSelect';
import styles from './index.module.less';

const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 5,
  },
};

const tailLayout = {
  wrapperCol: { offset: 3 },
};

const textAreaLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 21,
  },
};

/** 渲染比对列表 */
const renderDd = (name: string, list: DiffData[]) => {
  return (
    <Card>
      <dl>
        <dt>{name}</dt>
        {list.map((it) => {
          return (
            <dd key={it.pageconfigDataWord}>
              【{it.pageconfigDataType === 1 ? '页面' : '功能'}】
              {it.pageconfigDataType === 2 &&
                `${it.page?.pageconfigDataRecordName}（${it.page?.pageconfigDataRecordWord}）-> `}
              {it.pageconfigDataName}（{it.pageconfigDataWord}）
            </dd>
          );
        })}
      </dl>
    </Card>
  );
};

/** 将configData转换成json并且校验数据格式正确性 */
const convertConfigData = (configData: string) => {
  let configDataJson: ConfigData;
  try {
    configDataJson = JSON.parse(configData);
    const { pageDataList, funcDataList } = configDataJson;
    if (!pageDataList || !pageDataList.length || !funcDataList || !funcDataList.length) {
      throw Error('配置文件格式有误');
    } else {
      // 1、判断识别码一致性
      const cache: Record<string, number> = {};
      pageDataList.forEach((item) => {
        if (cache[item.pageconfigDataRecordWord]) {
          cache[item.pageconfigDataRecordWord]++;
        } else {
          cache[item.pageconfigDataRecordWord] = 1;
        }
      });
      funcDataList.forEach((item) => {
        if (cache[item.pageconfigFuncRecordWord]) {
          cache[item.pageconfigFuncRecordWord]++;
        } else {
          cache[item.pageconfigFuncRecordWord] = 1;
        }
      });

      let errMessage = '存在重复识别码：';
      // 存在重复识别码
      let hasRepeat = false;
      Object.keys(cache).forEach((key) => {
        if (cache[key] > 1) {
          hasRepeat = true;
          errMessage = `${errMessage}${key}(${cache[key]});`;
        }
      });
      if (hasRepeat) {
        throw Error(errMessage);
      }
    }
  } catch (e) {
    message.error(e.message);
    return null;
  }
  return configDataJson;
};

const diffPage = (newPage: PageData[], oldPage: PageData[]): DiffData[] => {
  const list: DiffData[] = [];

  const newPageMap: Record<string, PageData> = newPage.reduce((result, page) => {
    result[page.pageconfigDataRecordWord] = page;
    return result;
  }, {});

  const oldPageMap: Record<string, PageData> = oldPage.reduce((result, page) => {
    result[page.pageconfigDataRecordWord] = page;
    return result;
  }, {});

  Object.keys(newPageMap).forEach((code) => {
    const np = newPageMap[code];
    const op = oldPageMap[code];
    if (!op) {
      // 新增
      list.push({
        pageconfigDataVerDifferentType: 0,
        pageconfigDataType: 1,
        pageconfigDataName: np.pageconfigDataRecordName,
        pageconfigDataWord: np.pageconfigDataRecordWord,
      });
    } else if (
      np.pageconfigDataRecordName !== op.pageconfigDataRecordName ||
      np.pageconfigPath !== op.pageconfigPath
    ) {
      list.push({
        pageconfigDataVerDifferentType: 1,
        pageconfigDataType: 1,
        pageconfigDataName: np.pageconfigDataRecordName,
        pageconfigDataWord: np.pageconfigDataRecordWord,
      });
    }
  });

  Object.keys(oldPageMap).forEach((code) => {
    const np = newPageMap[code];
    const op = oldPageMap[code];
    if (!np) {
      // 删除
      list.push({
        pageconfigDataVerDifferentType: 2,
        pageconfigDataType: 1,
        pageconfigDataName: op.pageconfigDataRecordName,
        pageconfigDataWord: op.pageconfigDataRecordWord,
      });
    }
  });

  return list;
};

const diffFunc = (newFunc: FuncData[], oldFunc: FuncData[]) => {
  const list: DiffData[] = [];
  const errorList: FuncData[] = [];

  const newFuncMap: Record<string, FuncData> = newFunc.reduce((result, func) => {
    result[func.pageconfigFuncRecordWord] = func;
    return result;
  }, {});

  const oldFuncMap: Record<string, FuncData> = oldFunc.reduce((result, func) => {
    result[func.pageconfigFuncRecordWord] = func;
    return result;
  }, {});

  Object.keys(newFuncMap).forEach((code) => {
    const nf = newFuncMap[code];
    const of = oldFuncMap[code];
    if (!of) {
      // 新增
      list.push({
        pageconfigDataVerDifferentType: 0,
        pageconfigDataType: 2,
        pageconfigDataName: nf.pageconfigFuncRecordName,
        pageconfigDataWord: nf.pageconfigFuncRecordWord,
        page: nf.page,
      });
    } else if (nf.pageconfigDataWord !== of.pageconfigDataWord) {
      // 异常数据：功能换了页面没有还识别码
      errorList.push(nf);
    } else if (nf.pageconfigFuncRecordName !== of.pageconfigFuncRecordName) {
      list.push({
        pageconfigDataVerDifferentType: 1,
        pageconfigDataType: 2,
        pageconfigDataName: nf.pageconfigFuncRecordName,
        pageconfigDataWord: nf.pageconfigFuncRecordWord,
        page: nf.page,
      });
    }
  });

  Object.keys(oldFuncMap).forEach((code) => {
    const nf = newFuncMap[code];
    const of = oldFuncMap[code];
    if (!nf) {
      // 删除
      list.push({
        pageconfigDataVerDifferentType: 2,
        pageconfigDataType: 2,
        pageconfigDataName: of.pageconfigFuncRecordName,
        pageconfigDataWord: of.pageconfigFuncRecordWord,
      });
    }
  });

  if (errorList && errorList.length) {
    const errorInfo = `异常数据:${errorList.reduce((result, item) => {
      return `${result}${item.page?.pageconfigDataRecordName}(${item.page?.pageconfigDataRecordWord})->${item.pageconfigFuncRecordName}（${item.pageconfigFuncRecordWord}）`;
    }, '')}`;
    message.error(errorInfo);
    throw Error(errorInfo);
  }

  return list;
};

const diff = (newData: ConfigData, oldData: ConfigData): DiffData[] => {
  return [
    ...diffPage(newData?.pageDataList || [], oldData?.pageDataList || []),
    ...diffFunc(newData?.funcDataList || [], oldData?.funcDataList || []),
  ];
};

const ProductDetail: React.FC = () => {
  const [form] = Form.useForm<ConfigDataFormValues>();
  const history = useHistory();
  const [diffList, setDiffList] = useState<DiffData[]>([]);

  // 没有比对数据
  const noDiff = useMemo(() => {
    return !diffList || !diffList.length;
  }, [diffList]);

  // 添加
  const addPageConfigDataRes = useRequest(addPageConfigData, {
    manual: true,
    onSuccess: () => {
      message.success('添加成功!');
      history.goBack();
    },
  });

  // 查询老的数据
  const selectLatePageDataRes = useRequest(selectLatePageData, {
    manual: true,
    formatResult: (res) => res.data,
  });

  // 提交
  const onFinish = (values: ConfigDataFormValues) => {
    if (noDiff) {
      message.error('没有检测到差异数据');
      return;
    }

    // 数据校验字符串转json
    const configData = convertConfigData(values.configData);

    if (configData) {
      // 保存
      addPageConfigDataRes.run({
        mainProductId: values.mainProductId,
        pageconfigDataVerNumber: values.pageconfigDataVerNumber,
        pageconfigDataName: values.pageconfigDataName,
        pageDataList: configData.pageDataList,
        funcDataList: configData.funcDataList,
        diffDataList: diffList,
        pageconfigDataOldverId: selectLatePageDataRes.data?.dataVerId,
      });
    }
  };

  // 取消
  const handleGoBack = useCallback(() => {
    history.goBack();
  }, [history]);

  // 比对
  const handleDiff = useCallback(async () => {
    const values = form.getFieldsValue();
    if (!values.mainProductId) {
      message.error('请选择所属产品');
      return;
    }
    // 数据校验字符串转json
    const configData = convertConfigData(values.configData);
    if (configData) {
      let oldConfigData = await selectLatePageDataRes.run({ mainProductId: values.mainProductId });
      if (!oldConfigData) {
        oldConfigData = {} as SelectLatePageDataRes;
      }
      try {
        setDiffList(diff(configData, oldConfigData));
      } catch (e) {
        // e
      }
    }
  }, []);
  // 新增列表
  const diffAddList = useMemo(() => {
    return diffList.filter((item) => {
      return item.pageconfigDataVerDifferentType === 0;
    });
  }, [diffList]);
  // 修改列表
  const diffUpdateList = useMemo(() => {
    return diffList.filter((item) => {
      return item.pageconfigDataVerDifferentType === 1;
    });
  }, [diffList]);
  // 删除列表
  const diffDelList = useMemo(() => {
    return diffList.filter((item) => {
      return item.pageconfigDataVerDifferentType === 2;
    });
  }, [diffList]);

  return (
    <div className={styles['config-data-detail-page']}>
      <Form {...layout} form={form} onFinish={onFinish}>
        <Form.Item
          label="数据文件名"
          name="pageconfigDataName"
          rules={[{ required: true, message: '数据文件名' }]}
        >
          <Input disabled={!noDiff} placeholder="请输入数据文件名" />
        </Form.Item>
        <Form.Item
          label="版本"
          name="pageconfigDataVerNumber"
          rules={[{ required: true, message: '版本' }]}
        >
          <InputNumber style={{ width: 217 }} disabled={!noDiff} placeholder="请输入版本" />
        </Form.Item>
        <Form.Item
          label="所属产品"
          name="mainProductId"
          rules={[{ required: true, message: '请选择所属产品' }]}
        >
          <MainProductListSelect disabled={!noDiff} placeholder="请选择所属产品" />
        </Form.Item>
        <Form.Item
          {...textAreaLayout}
          label="配置"
          name="configData"
          rules={[{ required: true, message: '请输入配置' }]}
        >
          <Input.TextArea disabled={!noDiff} placeholder="请输入配置" rows={5} />
        </Form.Item>
        <Form.Item {...tailLayout}>
          <Button onClick={handleGoBack}>取消</Button>
          <Button type="primary" onClick={handleDiff} style={{ marginLeft: 16 }}>
            比对
          </Button>
          <Button
            disabled={noDiff}
            type="primary"
            htmlType="submit"
            style={{ marginLeft: 16 }}
            loading={addPageConfigDataRes.loading}
          >
            创建
          </Button>
        </Form.Item>
      </Form>
      {!noDiff && renderDd('新增', diffAddList)}
      {!noDiff && renderDd('修改', diffUpdateList)}
      {!noDiff && renderDd('删除', diffDelList)}
    </div>
  );
};

export default ProductDetail;
