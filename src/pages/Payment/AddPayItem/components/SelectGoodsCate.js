import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
  useRef,
} from 'react';
import { Modal, Select, Divider, Input, message, Spin } from 'antd';
import classNames from 'classnames';
import { get } from '@/utils/request';
import { router } from 'dva';
import api from '../api';

const { Link } = router;
const { Search } = Input;
const { Option } = Select;

/**
 * 对话框
 * @param {*} param
 * @param {*} ref
 */
const SelectGoodsCate = ({ brand, onChange, value }, ref) => {
  const child = useRef();
  // 后台类目数据
  const [cateList, setCateList] = useState([]);
  // 后台常用类目
  const [popularCateList, setPopularCateList] = useState([]);
  // 当前选择
  const [cateValue, setCateValue] = useState([]);
  // 当前选择的常用类目
  const [popularCate, setPopularCate] = useState(null);
  const [isShow, setIsShow] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const handleShow = () => {
    setIsShow(true);
  };
  const handleCancel = () => {
    setIsShow(false);
  };
  const handleOk = () => {
    if (!popularCate && cateValue.length === 0) {
      return message.warning('请选择后台类目!');
    }
    onChange(popularCate ? [popularCate] : cateValue);
    handleCancel();
  };

  const _init = useCallback(() => {
    setModalLoading(true);
    getCateList();
    getBackPopularCate();
  }, []);
  useEffect(() => {
    _init();
  }, [_init]);
  // 获取顶层类目
  const getCateList = async () => {
    const data = await get(api.getBackCate, {});
    setCateList([data.data]);
  };
  // ById获取类目
  const getCateListById = async (id, index) => {
    const data = await get(api.getBackCateById, { parentCateId: id });
    if (data.data.length === 0) {
      return;
    }
    let newList = [...cateList];
    newList[index + 1] = data.data;
    newList.splice(index + 2);
    setCateList(newList);
  };

  // 选择框改变事件, 获取子类目数据
  const handleChange = (item, index) => {
    let newValue = [...cateValue];
    newValue[index] = item;
    newValue.splice(index + 1);
    setCateValue(newValue);
    setPopularCate(null);
    getCateListById(item.cateInnerId, index);
  };
  const handlePopularCateChange = (item) => {
    setPopularCate(item);
    setCateValue([]);
    setCateList([[...cateList[0]]]);
    child.current.initValue();
  };
  const addBackPopularCate = async () => {
    if (cateValue.length === 0) {
      return message.warning('请先选择类目');
    }
    const cateInnerId = cateValue[cateValue.length - 1].cateInnerId;
    if (!cateInnerId) {
      return message.error('错误');
    }
    await get(api.addBackPopularCate, { cateInnerId });
    getBackPopularCate();
    message.success('设置常用类目成功!');
  };
  const deleteBackPopularCate = async () => {
    if (!popularCate) {
      return message.warning('请先选择类目');
    }
    const cateInnerId = popularCate.cateInnerId;
    await get(api.deleteBackPopularCate, { cateInnerId });
    getBackPopularCate();
    setPopularCate(null);
    message.success('删除常用类目成功!');
  };
  const getBackPopularCate = async () => {
    const results = await get(api.getBackPopularCate);
    setPopularCateList(results.data);
    setModalLoading(false);
  };
  const resetData = async () => {
    _init();
    setPopularCate(null);
    setCateValue([]);
  };
  const renderCateValue = useMemo(() => {
    let value = '';
    if (cateValue.length > 0) {
      for (let item of cateValue) {
        value = value ? value + ` > ${item.cateName}` : value + item.cateName;
      }
      return value;
    }
    if (popularCate) {
      value = popularCate.cateName;
      return value;
    }
    return '无';
  }, [cateValue, popularCate]);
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
  return (
    <div className="select-goods-cate">
      {/* <div
        className="select-cate-btn"
        onClick={() => {
          if (!brand) {
            // return message.warning("请先选择品牌!");
          }
          handleShow();
        }}
      ></div> */}
      <Input
        onClick={() => {
          if (!brand) {
            // return message.warning("请先选择品牌!");
          }
          handleShow();
        }}
        placeholder="点击选择后台类目"
        value={value ? value.map((d) => d.cateName).join('>') : null}
        style={{ width: '240px' }}
      />
      <Modal
        title="选择后台类目"
        getContainer={false}
        visible={isShow}
        maskClosable={false}
        onOk={() => {
          handleOk();
        }}
        onCancel={() => {
          handleCancel();
        }}
        width={800}
      >
        <Spin spinning={modalLoading}>
          <div className="select-goods-cate-main">
            <div className="list">
              <div className="item">
                <div className="label">当前品牌:</div>
                <div className="value">{brand ? brand.children : '无'}</div>
              </div>
              <div className="item">
                <div className="label">选择常用类目:</div>
                <div className="value">
                  <Select
                    style={{ width: 244 }}
                    placeholder="请选择"
                    value={popularCate ? popularCate.cateInnerId : []}
                    onChange={(id, item) => {
                      handlePopularCateChange({
                        cateInnerId: item.value,
                        cateName: item.children,
                      });
                    }}
                  >
                    {renderOptions(popularCateList, 'cateInnerId', 'cateName')}
                  </Select>
                  <div className="btn" style={{ marginLeft: 20 }} onClick={deleteBackPopularCate}>
                    删除
                  </div>
                </div>
              </div>
              <Divider></Divider>
              <div className="item">
                <div className="label">您当前选择的是:</div>
                <div className="value">
                  <div className="text">{renderCateValue}</div>
                  <div className="btn" onClick={addBackPopularCate}>
                    设为常用类目
                  </div>
                  <div className="btn">
                    <Link to="/goods/addBackstageCategory" target="_blank">
                      添加新后台类目
                    </Link>
                  </div>
                  <div className="btn" onClick={resetData}>
                    刷新
                  </div>
                </div>
              </div>
            </div>
            <div className="select-wrap">
              {cateList.map((d, i) => {
                return (
                  <SelectList
                    ref={child}
                    key={i}
                    style={{ marginRight: '20px' }}
                    list={d}
                    labelName={'cateName'}
                    valueName={'cateInnerId'}
                    onChange={(e) => {
                      handleChange(e, i);
                    }}
                  ></SelectList>
                );
              })}
            </div>
          </div>
        </Spin>
      </Modal>
    </div>
  );
};

/**
 * 自定义下拉框
 * @param {*} param0
 */
const SelectList = forwardRef(({ list, style, labelName, valueName, onChange }, ref) => {
  const [keyword, setKeyword] = useState('');
  const [options, setOptions] = useState(list);
  const [filtr, setFiltr] = useState('');
  /**
   * 传递方法到父组件
   */
  useImperativeHandle(ref, () => ({
    initValue: () => {},
  }));
  useEffect(() => {
    setKeyword('');
    setFiltr('');
    setOptions(list);
  }, [list]);
  useEffect(() => {
    console.log(keyword);
  }, [keyword]);
  // 储存搜索的值
  const handleSearch = (e) => {
    setFiltr(e);
  };
  // 储存搜索的值
  const handleInput = (e) => {
    setFiltr(e.target.value);
  };
  // 向上层返回当前所选项
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleChange = (item) => {
    setKeyword(item[valueName]);
    onChange(item);
  };
  const renderOptions = useMemo(() => {
    return options
      .filter((d) => d[labelName].indexOf(filtr) !== -1)
      .map((d) => {
        return (
          <div
            className={classNames('item', {
              'item-active': d[valueName] === keyword,
            })}
            key={d[valueName]}
            onClick={() => {
              handleChange(d);
            }}
          >
            {d[labelName]}
          </div>
        );
      });
  }, [options, labelName, filtr, valueName, keyword, handleChange]);
  return (
    <div className="select-common" id="select-common" style={{ ...style }}>
      <div className="header-wrap" id="select-common-header-wrap">
        <Search
          placeholder="请输入"
          style={{ width: '100%' }}
          onSearch={handleSearch}
          onChange={handleInput}
        />
      </div>
      <div className="main-wrap">
        <div className="list-box">
          {renderOptions.length > 0 ? renderOptions : <div className="no-content">空空如也~</div>}
        </div>
      </div>
    </div>
  );
});

export default SelectGoodsCate;
