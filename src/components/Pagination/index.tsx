import { ReactNode, useEffect, useRef, useState } from 'react';
import { Divider, Button, Space, Select, Input } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import styles from './index.module.less';

const { Option } = Select;

interface IProps {
  current: number;
  pageSize: number;
  total: number;
  totalPage: number;
  onChange: (current: number, pageSize: number) => void;
  changeCurrent: (current: number) => void;
  changePageSize: (pageSize: number) => void;
  addonBefore?: ReactNode;
  showPagination?: boolean;
  [key: string]: any;
}

const Pagination: React.FC<IProps> = (props) => {
  const {
    current,
    pageSize,
    total,
    totalPage,
    onChange,
    changeCurrent,
    addonBefore,
    showPagination = true,
  } = props;

  const inputRef = useRef<Input>(null);

  const [value, setValue] = useState<string | number>(current);

  // 同步current
  useEffect(() => {
    setValue(current);
  }, [current]);

  const handleJump = (value: string) => {
    if (value) {
      let newCurrent = Number(value);
      if (typeof newCurrent === 'number' && !isNaN(newCurrent)) {
        newCurrent = parseInt(newCurrent + '');
        newCurrent = newCurrent < 1 ? 1 : newCurrent > totalPage ? totalPage : newCurrent;
        changeCurrent(newCurrent);
        // 填的小数
        if (newCurrent !== +value) {
          setValue(newCurrent);
        }
      }
    } else {
      setValue(1);
    }
  };

  return (
    <Space size={0} className={styles['pagination']}>
      <Space size={10} split={<Divider type="vertical" />}>
        {addonBefore}
        {showPagination && (
          <Space size={6} split={<Divider type="vertical" />}>
            <Space size={10}>
              <span>共 {total} 条</span>
              <span>每页</span>
              <Select
                value={pageSize}
                onChange={(val) => onChange(1, val)}
                className={styles['page-size-select']}
              >
                <Option value={20}>20</Option>
                <Option value={50}>50</Option>
                <Option value={100}>100</Option>
              </Select>
              <span>条</span>
            </Space>
            <Space size={6}>
              <span>至</span>
              <Input
                ref={inputRef}
                className={styles['jump-page-input']}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={(e) => handleJump(e.target.value)}
                onPressEnter={() => inputRef.current?.blur()}
              />
              <span>页</span>
              <Button
                className={styles['prev-btn']}
                icon={<LeftOutlined style={{ fontSize: 11, fontWeight: 'bold' }} />}
                disabled={current === 1}
                onClick={() => changeCurrent(current - 1)}
              ></Button>
              <Button
                className={styles['next-btn']}
                icon={<RightOutlined style={{ fontSize: 11, fontWeight: 'bold' }} />}
                disabled={current === totalPage}
                onClick={() => changeCurrent(current + 1)}
              ></Button>
            </Space>
          </Space>
        )}
      </Space>
    </Space>
  );
};

export default Pagination;
