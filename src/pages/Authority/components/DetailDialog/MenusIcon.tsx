import React from 'react';
import UploadTool from '@/components/UploadImage';

interface Props {
  value?: {
    uncheckIcon: string;
    checkIcon: string;
  };
  onChange?: (value: { uncheckIcon: string; checkIcon: string }) => void;
  disabled?: boolean;
}
const MenusIcon: React.FC<Props> = ({ value, onChange, disabled }) => {
  const handleChange = (e: string | string, type: number) => {
    if (type === 0) {
      onChange && onChange({ uncheckIcon: e, checkIcon: value?.checkIcon || '' });
    } else {
      onChange && onChange({ uncheckIcon: value?.uncheckIcon || '', checkIcon: e });
    }
  };
  return (
    <div className="menus-icon">
      <div className="menu-item">
        <UploadTool
          disabled={disabled}
          maxLength={1}
          value={value?.uncheckIcon ? [value?.uncheckIcon] : []}
          onChange={(e: any) => {
            handleChange(e?.[0], 0);
          }}
        />
        <div className="">未选中样式</div>
      </div>
      <div className="menu-item">
        <UploadTool
          disabled={disabled}
          maxLength={1}
          value={value?.checkIcon ? [value?.checkIcon] : []}
          onChange={(e: any) => {
            handleChange(e?.[0], 1);
          }}
        />
        <div className="">选中样式</div>
      </div>
    </div>
  );
};
export default MenusIcon;
