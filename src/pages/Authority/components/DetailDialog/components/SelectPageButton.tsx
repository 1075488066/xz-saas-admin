import React, { useCallback, useRef, useState } from 'react';
import { Button } from 'antd';
import { PageListItem } from '@/services/pageList';
import SelectPageDialog, { SelectPageDialogRef } from './SelectPageDialog/index';

interface IProps {
  disabled?: boolean;
  /** 页面id */
  value?: number;
  /** 页面名称 */
  pageconfigDataName?: string;
  /** 主产品id */
  mainProductId: number;
  /** 子产品id */
  subProductId: number;
  onChange?: (value: number, pageInfo: PageListItem) => void;
}

const SelectPageButton: React.FC<IProps> = ({
  value,
  pageconfigDataName,
  mainProductId,
  subProductId,
  disabled = false,
  onChange,
}) => {
  const [pageInfo, setPageInfo] = useState<PageListItem>();
  const selectPageDialog = useRef<SelectPageDialogRef>(null);

  const handleChange = useCallback(
    (_pageInfo: PageListItem) => {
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
      <SelectPageDialog
        ref={selectPageDialog}
        pageconfigDataId={value}
        mainProductId={mainProductId}
        subProductId={subProductId}
        onChange={handleChange}
      />
    </>
  );
};

export default SelectPageButton;
