import React, { useCallback, useRef, useState } from 'react';
import { Button } from 'antd';
import { FindSysPageconfigDataPageRes } from '@/services/pageList';
import SelectPageDialog, { SelectPageDialogRef } from './selectPageDialog';

interface IProps {
  disabled?: boolean;
  /** 页面id */
  value?: number;
  /** 页面名称 */
  pageconfigDataName?: string;
  onChange?: (value: number, pageInfo: FindSysPageconfigDataPageRes) => void;
}

const SelectPageButton: React.FC<IProps> = ({
  value,
  pageconfigDataName,
  disabled = false,
  onChange,
}) => {
  const [pageInfo, setPageInfo] = useState<FindSysPageconfigDataPageRes>();
  const selectPageDialog = useRef<SelectPageDialogRef>(null);

  const handleChange = useCallback(
    (_pageInfo: FindSysPageconfigDataPageRes) => {
      setPageInfo(_pageInfo);
      if (onChange) {
        onChange(_pageInfo.pageconfigDataId, _pageInfo);
      }
    },
    [onChange],
  );

  return (
    <>
      <Button disabled={disabled} onClick={() => selectPageDialog.current?.open()}>
        {pageInfo?.pageconfigDataName || pageconfigDataName || '选择页面'}
      </Button>
      <SelectPageDialog ref={selectPageDialog} pageconfigDataId={value} onChange={handleChange} />
    </>
  );
};

export default SelectPageButton;
