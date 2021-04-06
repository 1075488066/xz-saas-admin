import React from 'react';
import { Tooltip } from 'antd';
import { useDrag, useDrop } from 'react-dnd';
import styled from 'styled-components';

const type = 'DragableUploadList';

const DragableUploadListItem = ({ originNode, moveRow, file, fileList }) => {
  const ref = React.useRef(null);
  const index = fileList.indexOf(file);
  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: type,
      collect: (monitor) => {
        const { index: dragIndex } = monitor.getItem() || {};
        if (dragIndex === index) {
          return {};
        }
        return {
          isOver: monitor.isOver(),
        };
      },
      hover: (item: { type: string; index: number }) => {
        if (item.index !== index) {
          moveRow(item.index, index);
          item.index = index;
        }
      },
      drop: (item: { type: string; index: number }) => {
        moveRow(item.index, index);
      },
    }),
    [index, moveRow],
  );
  const [, drag] = useDrag(
    () => ({
      item: { type, index },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [index],
  );
  drop(drag(ref));
  const errorNode = (
    <Tooltip title={file.error} getPopupContainer={() => document.body}>
      {originNode.props.children}
    </Tooltip>
  );
  return (
    <div
      ref={ref}
      style={{ cursor: 'move', position: 'relative', height: '100%' }}
      className={`ant-upload-draggable-list-item`}
    >
      {file.status === 'error' ? errorNode : originNode}
      {file.status === 'done' && (
        <UploadSuccess>
          上传成功
          <br />
          100%
        </UploadSuccess>
      )}
    </div>
  );
};

export default DragableUploadListItem;

const UploadSuccess = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
`;
