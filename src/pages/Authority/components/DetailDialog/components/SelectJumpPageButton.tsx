import React, { useRef, useCallback, useState } from 'react';
import { Button } from 'antd';
import { FindSysAuthFeaturesTreeRes } from '@/services/authority';
import SelectJumpPageDialog, { SelectJumpPageDialogRef } from './selectJumpPageDialog';

interface IProps {
  disabled?: boolean;
  /** 关联路径id */
  value?: number;
  /** 关联路径名称 */
  jumpPageName?: string;
  /** 主产品id */
  mainProductId: number;
  /** 当前编辑的权限id  */
  currentAuthFeaturesId: number;
  onChange?: (value: number) => void;
}

const SelectJumpPageButton: React.FC<IProps> = (
  { disabled = false, value, jumpPageName, mainProductId, currentAuthFeaturesId, onChange },
  ref,
) => {
  const [linkFeaturesInfo, setLinkFeaturesInfo] = useState<FindSysAuthFeaturesTreeRes>();
  const selectJumpPageDialog = useRef<SelectJumpPageDialogRef>(null);

  const handleChange = useCallback(
    (_jumpPageInfo: FindSysAuthFeaturesTreeRes) => {
      setLinkFeaturesInfo(_jumpPageInfo);
      if (onChange) {
        onChange(_jumpPageInfo.authFeaturesId);
      }
    },
    [onChange],
  );

  return (
    <>
      <Button disabled={disabled} onClick={() => selectJumpPageDialog.current?.open()}>
        {linkFeaturesInfo?.authFeaturesName || jumpPageName || '选择页面'}
      </Button>
      <SelectJumpPageDialog
        ref={selectJumpPageDialog}
        linkFeaturesId={value}
        mainProductId={mainProductId}
        currentAuthFeaturesId={currentAuthFeaturesId}
        onChange={handleChange}
      />
    </>
  );
};

export default SelectJumpPageButton;
