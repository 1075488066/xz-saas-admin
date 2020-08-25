import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { Modal, Select, Divider, Input, message, Spin } from 'antd';
import classNames from 'classnames';
import { get } from '@/utils/request';
import { Link } from 'umi';
import api from '../api';

const { Search } = Input;
const { Option } = Select;

const SelectGoodsCate = ({ brand, onChange, value }) => {
  // 后台常用类目
  const [popularCateList, setPopularCateList] = useState([]);
  const [backCateList, setBackCateList] = useState([]);
  const [originBackCateList, setOriginBackCateList] = useState([]);
  const [current, setCurrent] = useState([]);
  const [currentPopular, setCurrentPopular] = useState(null);
  const [isShow, setIsShow] = useState(false);
  const showModal = () => {
    setIsShow(true);
  };
  const cancelModal = () => {
    setIsShow(false);
  };
  const handleOk = () => {
    if (current.length === 0 && !currentPopular) {
      return message.warning('您还没有选择后台类目');
    }
    // 这里做下兼容, 如果全部类目里搜不到常用类名, 就直接返回常用类目, 不返回完整路径
    let data =
      current.length > 0
        ? current
        : popularCateList.filter((d) => d.cateInnerId === currentPopular);
    onChange(data);
    cancelModal();
  };
  const getAllBackCateList = async () => {
    const { data } = await get(api.getAllBackCateList, {
      currentPage: 1,
      pageSize: 999,
    });
    if (data.records) {
      setOriginBackCateList(data.records);
      setBackCateList([data.records.filter((d) => d?.parentCateId == undefined)]);
    }
  };
  const _init = useCallback(() => {
    getAllBackCateList();
    getBackPopularCate();
    setCurrent([]);
  }, []);

  /**
   * 树状结构
   */
  const setTreeData = useCallback((source) => {
    if (!source) return;
    let cloneData = JSON.parse(JSON.stringify(source));
    return cloneData.filter((father) => {
      let branchArr = cloneData.filter((child) => father.cateInnerId == child.parentCateId);
      if (branchArr.length > 0) {
        father.children = branchArr;
      } else {
        father.children = '';
      }
      return father.parentCateId == undefined;
    });
  }, []);

  const getBackPopularCate = async () => {
    const results = await get(api.getBackPopularCate);
    setPopularCateList(results.data);
  };
  const deleteBackPopularCate = async () => {
    if (!currentPopular) {
      return message.warning('请先选择类目');
    }
    await get(api.deleteBackPopularCate, { cateInnerId: currentPopular });
    getBackPopularCate();
    message.success('删除常用类目成功!');
    setCurrentPopular(null);
  };
  /**
   * 查找所有父节点
   * @param {*} value
   * @param {*} parentCateId
   */
  const arrayTrans = (value, parentCateId) => {
    if (!parentCateId) {
      return value;
    }
    for (let item of originBackCateList) {
      if (item.cateInnerId === parentCateId) {
        value.unshift(item);
      }
    }
    return arrayTrans(value, value[0].parentCateId);
  };
  /**
   * 选择常用类目 并设置完整路径
   * @param {*} id
   */
  const handleSetCurrentPopular = (id) => {
    setCurrentPopular(id);
    try {
      let parentCate = originBackCateList.filter((d) => d?.cateInnerId === id)[0];
      let newCurrent = arrayTrans([], parentCate?.parentCateId).concat([parentCate]);
      setCurrent(newCurrent);
      let list = [];
      newCurrent.forEach(({ parentCateId }) => {
        list.push(originBackCateList.filter((d) => d?.parentCateId === parentCateId));
      });
      setBackCateList(list);
    } catch (err) {}
  };
  /**
   * 设置常用类目
   */
  const addBackPopularCate = async () => {
    if (current.length === 0) {
      return message.warning('请先选择类目');
    }
    const cateInnerId = current[current.length - 1].cateInnerId;
    if (!cateInnerId) {
      return message.error('错误');
    }
    await get(api.addBackPopularCate, { cateInnerId });
    getBackPopularCate();
    message.success('设置常用类目成功!');
  };
  const handleChange = (item, i) => {
    let cloneData = JSON.parse(JSON.stringify(originBackCateList));
    let newChild = cloneData.filter((d) => d.parentCateId === item.cateInnerId);
    // 设置当前值
    let newCurrent = [...current];
    newCurrent[i] = item;
    newCurrent.splice(i + 1);
    setCurrent(newCurrent);
    // 寻找下一级
    if (newChild.length === 0) {
      return;
    }
    let newBackCateList = [...backCateList];
    newBackCateList[i + 1] = newChild;
    newBackCateList.splice(i + 2);
    setBackCateList(newBackCateList);
    setCurrentPopular(null);
  };
  /**
   * 渲染下拉选择
   */
  const renderSelectOptions = useCallback((list, id, name) => {
    return list.map((d, i) => {
      return (
        <Option value={d[id]} key={d[id]}>
          {d[name]}
        </Option>
      );
    });
  }, []);
  useEffect(() => {
    _init();
  }, [_init]);

  const renderCurrentValue = useMemo(() => {
    let value = '';
    if (current.length > 0) {
      for (let item of current) {
        value = value ? value + ` > ${item.cateName}` : value + item.cateName;
      }
      return value;
    }
    return '无';
  }, [current]);
  return (
    <div className="select-goods-cate">
      <Input
        onClick={() => {
          if (!brand) {
            // return message.warning("请先选择品牌!");
          }
          showModal();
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
          cancelModal();
        }}
        width={800}
      >
        <Spin spinning={false}>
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
                    value={currentPopular}
                    onChange={(id) => {
                      handleSetCurrentPopular(id);
                    }}
                  >
                    {renderSelectOptions(popularCateList, 'cateInnerId', 'cateName')}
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
                  <span className="text">{renderCurrentValue}</span>
                  <span
                    className="btn"
                    onClick={addBackPopularCate}
                    style={{ color: current.length > 0 ? '' : '#cccccc' }}
                  >
                    设为常用类目
                  </span>
                  <span className="btn">
                    <Link to="/goods/addBackstageCategory" target="_blank">
                      添加新后台类目
                    </Link>
                  </span>
                </div>
                <span className="btn" style={{ float: 'right' }} onClick={_init}>
                  刷新
                </span>
              </div>
            </div>
            <div className="select-wrap">
              {backCateList.map((d, i) => {
                return (
                  <SelectList
                    // ref={child}
                    key={i}
                    list={d}
                    labelName={'cateName'}
                    valueName={'cateInnerId'}
                    onChange={(e) => {
                      handleChange(e, i);
                    }}
                    value={current[i]}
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
const SelectList = forwardRef(({ list, labelName, valueName, onChange, value }, ref) => {
  const [options, setOptions] = useState(list);
  const [filtr, setFiltr] = useState('');
  /**
   * 传递方法到父组件
   */
  useImperativeHandle(ref, () => ({
    initValue: () => {},
  }));
  useEffect(() => {
    setFiltr('');
    setOptions(list);
  }, [list]);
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
    onChange(item);
  };
  const renderOptions = useMemo(() => {
    return options
      .filter((d) => d[labelName].indexOf(filtr) !== -1)
      .map((d) => {
        return (
          <div
            className={classNames('item', {
              'item-active': d[valueName] === value?.cateInnerId,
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
  }, [options, labelName, filtr, valueName, handleChange, value]);
  return (
    <div className="select-common" id="select-common" style={{ marginRight: 20 }}>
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
