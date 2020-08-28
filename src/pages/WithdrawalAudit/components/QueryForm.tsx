import React from 'react';
import { Form, Space, Button, Select } from 'antd';
import { useRequest } from 'ahooks';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';
import DateRangeSelector from '@/components/DateRangeSelector';
import { getApplicantList, reviewStatusList } from '@/services/withdrawalAudit';

const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={d[id]}>
        {d[name]}
      </Select.Option>
    );
  });
};
const QueryFrom: React.FC<{ form: FormInstance; search: any }> = ({ form, search }) => {
  const applicantList = useRequest(getApplicantList, {
    initialData: [],
    formatResult: (res) => res.data,
  });
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="申请商家" name="teaId">
          <Select placeholder="全部">
            {renderOptions(applicantList.data, 'withdrawApplyTeaId', 'withdrawApplyTeaName')}
          </Select>
        </Form.Item>
        <Form.Item label="提现状态" name="withdrawApplyStatus">
          <Select placeholder="全部">{renderOptions(reviewStatusList)}</Select>
        </Form.Item>
        <Form.Item label="申请时间" name="date" className="query-date-range">
          <DateRangeSelector />
        </Form.Item>
        <Form.Item className="query-buttons">
          <Space size={16}>
            <Button type="primary" icon={<SearchOutlined />} onClick={() => search.submit()}>
              查询
            </Button>
            <Button onClick={() => search.reset()}>重置</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default QueryFrom;
