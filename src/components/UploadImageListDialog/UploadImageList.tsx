import React, { useState, useImperativeHandle, useEffect, useCallback, useRef } from 'react';
import { Button, Pagination } from 'antd';
import classNames from 'classnames';
import { get } from '@/utils/request';
import { ali } from '@/utils/image';
import useStateMulti from '@/hooks/useStateMulti';
import Cfg from '@/config/index';
import UploadImageDialog from './UploadImageDialog/index';
import styles from './index.module.less';

interface CompParams {
  maxLength: number;
  size: number;
  value: string[];
}

const UploadImageList = React.forwardRef(({ value, maxLength, size }: Partial<CompParams>, ref) => {
  const [selectedImgs, setSelectedImgs]: any = useState(value);
  const [state, setState] = useStateMulti({
    currentPage: 1,
    pageSize: 21,
    total: 0,
    list: [],
  });
  const uploadImageDialog: any = useRef();
  //选择
  const handleSelect = ({ imageKey }: { imageKey: string }) => {
    let index = selectedImgs.indexOf(imageKey);
    if (index > -1) {
      setSelectedImgs(
        selectedImgs.filter((_: string, i: number) => {
          if (index === i) return false;
          return true;
        }),
      );
    } else {
      if (!maxLength || maxLength > selectedImgs.length) {
        setSelectedImgs([...selectedImgs, imageKey]);
      } else {
        setSelectedImgs([...selectedImgs.slice(1), imageKey]);
      }
    }
  };

  const loadImgs = useCallback(() => {
    get('/oss/operation/sysSaasImagesStore/findCDR', {
      currentPage: state.currentPage,
      pageSize: state.pageSize,
    }).then(({ data }) => {
      setState({
        total: data.total,
        list: data.records.map((it: any) => ({
          ...it,
          imageKey: Cfg.ossDomain + it.imageKey,
        })),
      });
    });
  }, [setState, state.currentPage, state.pageSize]);

  //加载图片
  useEffect(() => {
    loadImgs();
  }, [loadImgs]);

  useImperativeHandle(ref, () => {
    return {
      getSelectedImgs: () => selectedImgs,
    };
  });

  return (
    <div className={styles['upload-image-list-wrap']}>
      <Button onClick={() => uploadImageDialog.current.open()}>上传图片</Button>
      <div className={styles['upload-image-list']}>
        {state.list.map((item: any) => {
          let index = selectedImgs.indexOf(item.imageKey);
          return (
            <div
              className={classNames(styles['upload-image-item'], {
                [styles['upload-image-item-active']]: index > -1,
                [styles['upload-image-item-disabled']]:
                  index === -1 && maxLength && maxLength <= selectedImgs.length,
              })}
              onClick={() => handleSelect(item)}
              key={item.imageKey}
            >
              {index > -1 ? <span className={styles['select-index-tag']}>{index + 1}</span> : null}
              <div
                className={styles['upload-images-item-img']}
                style={{ backgroundImage: `url(${ali(item.imageKey, 88)})` }}
              />
            </div>
          );
        })}
      </div>
      {state.list && state.list.length ? (
        <Pagination
          size="small"
          total={state.total}
          pageSize={state.pageSize}
          showQuickJumper={true}
          showSizeChanger={false}
          current={state.currentPage}
          onChange={(currentPage) =>
            setState({
              currentPage,
            })
          }
        />
      ) : null}

      <UploadImageDialog ref={uploadImageDialog} onChange={loadImgs} size={size} />
    </div>
  );
});

export default UploadImageList;
