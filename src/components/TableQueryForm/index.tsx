import { Form, Row, Col, Button, Space, Divider } from 'antd';
import type { FormProps } from 'antd/es/form';
import { useToggle } from 'ahooks';
import IconFont from '@/components/IconFont';
import { useEffect, useRef, useState } from 'react';

interface IProps extends FormProps {
  search: {
    type: 'simple' | 'advance';
    changeType: () => void;
    submit: () => void;
    reset: () => void;
  };
  onReset?: () => void;
}

const TableQueryForm: React.FC<IProps> = (props) => {
  const { search, children, onReset, ...formProps } = props;

  const [multiLine, setMultiLine] = useState(false);

  const [showMore, { toggle: toggleShowMore }] = useToggle(false);

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current && contentRef.current.offsetHeight > 59) {
      setMultiLine(true);
    }
  }, []);

  return (
    <div
      className="query-form-container"
      style={{
        height: showMore ? contentRef.current!.offsetHeight + 16 : 59,
        overflow: 'hidden',
      }}
    >
      <div ref={contentRef}>
        <Form {...formProps} layout="inline">
          <Row wrap={false} style={{ width: '100%' }}>
            <Col flex="auto">
              <div className="ant-form ant-form-inline">{children}</div>
            </Col>
            <Col flex={multiLine ? '240px' : '160px'}>
              <Space size={30} split={<Divider type="vertical" />}>
                <Space size={12}>
                  <Button type="primary" htmlType="submit">
                    查询
                  </Button>
                  <Button onClick={onReset || search?.reset}>重置</Button>
                </Space>
                {multiLine && (
                  <IconFont
                    style={{
                      fontSize: 12,
                      transition: 'transform .5s',
                      transform: `rotate(${showMore ? '-90deg' : '90deg'})`,
                    }}
                    type="iconshousuomianban"
                    onClick={() => toggleShowMore()}
                  />
                )}
              </Space>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
};

export default TableQueryForm;
