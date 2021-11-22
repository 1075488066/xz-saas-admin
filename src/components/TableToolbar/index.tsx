import { Button, Space, Row, Col } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import Pagination from '@/components/Pagination';

export interface IProps {
  showRefresh?: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    totalPage: number;
    onChange: (current: number, pageSize: number) => void;
    changeCurrent: (current: number) => void;
    changePageSize: (pageSize: number) => void;
    [key: string]: any;
  };
  refresh: () => any;
  selectLength?: number;
  children?: React.ReactNode;
  showPagination?: boolean;
}

const TableToolbar: React.FC<IProps> = (props) => {
  const {
    pagination,
    refresh,
    selectLength,
    children,
    showPagination = true,
    showRefresh = true,
  } = props;

  const addonBefore = 'selectLength' in props && (
    <Space size={6}>
      <span>已选</span>
      <span style={{ color: '#1969F1', fontWeight: 'bold' }}>{selectLength}</span>
      <span>项</span>
    </Space>
  );

  return (
    <Row>
      <Col flex="auto">
        <Space size={10}>
          {children}
          {showRefresh && (
            <Button
              onClick={refresh}
              icon={<SyncOutlined style={{ fontSize: 12, color: '#8A909F' }} />}
            />
          )}
        </Space>
      </Col>
      {(showPagination || !!addonBefore) && (
        <Col
          flex={showPagination ? '480px' : '120px'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <Pagination {...pagination} addonBefore={addonBefore} showPagination={showPagination} />
        </Col>
      )}
    </Row>
  );
};

export default TableToolbar;
