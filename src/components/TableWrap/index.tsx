import { Space } from 'antd';
import TableToolbar, { IProps as TableToolbarIProps } from '@/components/TableToolbar/index';

type IProps = TableToolbarIProps & {
  toolbar?: React.ReactNode;
};

const TableWrap: React.FC<IProps> = (props) => {
  const { toolbar, children, ...tableToolbarIProps } = props;
  return (
    <div className="query-table-container">
      <Space size={16} direction="vertical" style={{ width: '100%' }}>
        <TableToolbar {...tableToolbarIProps}>{toolbar}</TableToolbar>
        {/* 表格 */}
        {children}
        <TableToolbar {...tableToolbarIProps} showRefresh={false} />
      </Space>
    </div>
  );
};

export default TableWrap;
