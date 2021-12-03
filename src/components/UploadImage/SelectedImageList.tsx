import React, { useContext, useCallback, useRef } from 'react';
import styled from 'styled-components';
import arrayMove from 'array-move';
import classNames from 'classnames';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DeleteOutlined } from '@ant-design/icons';
import { ali } from '@/utils/image';
import Context from './Context';

interface IProps {}

const ImageList: React.FC<IProps> = ({ children }) => {
  const { maxLength, images, setImages } = useContext(Context);

  // 拖拽
  const moveRow = useCallback(
    (dragIndex, hoverIndex) => {
      setImages(arrayMove(images, dragIndex, hoverIndex));
    },
    [images, setImages],
  );

  // 删除
  const onDel = useCallback(
    (index: number) => {
      setImages(images.filter((_, i) => i !== index));
    },
    [images, setImages],
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <ImageListWrapper>
        {(images || [])?.map((img, index) => {
          return <ImageItem key={img} index={index} img={img} moveRow={moveRow} onDel={onDel} />;
        })}
        {maxLength > (images.length || 0) && children}
      </ImageListWrapper>
    </DndProvider>
  );
};

const type = Symbol('upload-image');

const ImageItem = ({ index, img, moveRow, onDel }) => {
  const { disabled } = useContext(Context);
  const ref = useRef(null);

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
        if (disabled) return;
        if (item.index !== index) {
          moveRow(item.index, index);
          item.index = index;
        }
      },
      drop: (item: { type: string; index: number }) => {
        if (disabled) return;
        moveRow(item.index, index);
      },
    }),
    [index, moveRow],
  );

  const [, drag] = useDrag(
    () => ({
      item: { type, index },
    }),
    [index],
  );

  drop(drag(ref));

  return (
    <li
      ref={ref}
      style={{ cursor: 'move' }}
      className={classNames({
        'drop-over': isOver,
      })}
    >
      {!disabled && (
        <div className="selected-image-item-mask">
          <DeleteOutlined onClick={() => onDel(index)} />
        </div>
      )}
      <div
        className="selected-image-item-img"
        style={{
          backgroundImage: `url(${ali(img, 88)})`,
        }}
      ></div>
    </li>
  );
};

export const ImageListWrapper = styled.ul`
  display: flex;
  flex-wrap: wrap;
  li {
    position: relative;
    display: flex;
    flex: 0 0 90px;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    height: 90px;
    margin-right: 6px;
    margin-bottom: 6px;
    padding: 5px;
    overflow: hidden;
    background-color: white;
    border: 1px solid #d9d9d9;
    cursor: pointer;
    transition: all 1s;
    /* &.drop-over {
      border: 1px solid #1969f1;
    } */
    .selected-image-item-img {
      display: block;
      width: 100%;
      height: 100%;
      background-repeat: no-repeat;
      background-position: center center;
      background-size: contain;
    }
    &:hover {
      .selected-image-item-mask {
        display: block;
      }
    }
    .selected-image-item-mask {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      display: none;
      color: #fff;
      font-size: 18px;
      line-height: 100px;
      text-align: center;
      background-color: #00000049;
    }
  }
`;

export default ImageList;
