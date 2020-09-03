import React from 'react';
import UploadTool from '@/components/UploadTool';

interface Props {
  value?: {
    icon: string;
    activeIcon: string;
  };
  onChange?: (value: { icon: string; activeIcon: string }) => void;
}
const MenusIcon: React.FC<Props> = ({ value, onChange }) => {
  const handleChange = (e: string | string, type: number) => {
    if (type === 0) {
      onChange && onChange({ icon: e, activeIcon: value?.activeIcon || '' });
    } else {
      onChange && onChange({ icon: value?.icon || '', activeIcon: e });
    }
  };
  return (
    <div className="menus-icon">
      <div className="menu-item">
        <UploadTool
          maxLength={1}
          value={value?.icon}
          onChange={(e: any) => {
            handleChange(e, 0);
          }}
        />
        <div className="">未选中样式</div>
      </div>
      <div className="menu-item">
        <UploadTool
          maxLength={1}
          value={value?.activeIcon}
          onChange={(e: any) => {
            handleChange(e, 1);
          }}
        />
        <div className="">选中样式</div>
      </div>
    </div>
  );
};
export default MenusIcon;
