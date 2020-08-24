import React, { useState } from 'react';
import { List } from 'antd';
import { useHistory } from 'umi';
import classNames from 'classnames';
import moment from 'moment';
import './index.less';

const Home: React.FC = () => {
  const history = useHistory();
  const [choosedIndex, setChoosedIndex] = useState(1);
  const data = [
    { title: '【重要】系统升级通知', date: 156455545 },
    { title: '【重要】系统升级通知', date: 156455545 },
    { title: '【重要】系统升级通知', date: 156455545 },
  ];
  const list = [
    { name: '基础模块1', icon: 'home' },
    { name: '基础模块2', icon: 'home' },
    { name: '基础模块3', icon: 'home' },
    { name: '基础模块4', icon: 'home' },
    { name: '基础模块5', icon: 'home' },
  ];
  const handleGoNoticeDetail = (id: string) => {
    // 跳转到详情页，不应该是编辑页

    history.push(`/notice/detail?sysStoresysNoticeId=${id}`);
  };
  return (
    <div className="home-wrap">
      <div className="tabs-box">
        {list.map((item, index) => {
          return (
            <div
              className={classNames('card-item', {
                'card-item-active': choosedIndex === index,
              })}
              key={item.name}
              onClick={() => setChoosedIndex(index)}
            >
              {item.name}
            </div>
          );
        })}
      </div>
      <div className="content-box">
        <div className="public-content content-left">
          <div>
            <List
              header={
                <div className="header-box">
                  <div className="notices">公告</div>
                  <div className="more-btn">更多&gt;&gt;</div>
                </div>
              }
              dataSource={data}
              renderItem={(item) => (
                <List.Item className="list-item" onClick={() => handleGoNoticeDetail(item.id)}>
                  <div className="title">{item.title}</div>
                  <div className="date">{moment(item.date).format('YYYY-MM-DD HH:mm:ss')}</div>
                </List.Item>
              )}
            />
          </div>
        </div>
        <div className="public-content content-cneter">
          <div>
            <List
              header={
                <div className="header-box">
                  <div className="notices">公告</div>
                  <div className="more-btn">更多&gt;&gt;</div>
                </div>
              }
              dataSource={data}
              renderItem={(item) => (
                <List.Item className="list-item">
                  <div className="title">{item.title}</div>
                  <div className="date">{moment(item.date).format('YYYY-MM-DD HH:mm:ss')}</div>
                </List.Item>
              )}
            />
          </div>
        </div>
        <div className="public-content content-middle">
          <div>
            <List
              header={
                <div className="header-box">
                  <div className="notices">公告</div>
                  <div className="more-btn">更多&gt;&gt;</div>
                </div>
              }
              dataSource={data}
              renderItem={(item) => (
                <List.Item className="list-item">
                  <div className="title">{item.title}</div>
                  <div className="date">{moment(item.date).format('YYYY-MM-DD HH:mm:ss')}</div>
                </List.Item>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
