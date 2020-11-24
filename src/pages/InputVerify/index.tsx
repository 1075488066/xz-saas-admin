import React, { PureComponent } from 'react';
import { getName } from '@/utils/address';
// import Tips from './components/Tips';
import './index.less';
import { get } from '@/utils/request';
import { ali } from '@/utils/image';
import { Button, Space, message } from 'antd';
import { history } from 'umi';

class ViewAuth extends PureComponent {
  constructor(props: any) {
    super(props);
    this.state = {
      tipStatus: 1,
      data: {},
    };
    this.handleClickName = this.handleClickName.bind(this);
    this.formatPhone = this.formatPhone.bind(this);
    this.formatEmail = this.formatEmail.bind(this);
    this.handleVerify = this.handleVerify.bind(this);
  }

  componentDidMount() {
    console.log('componentDidMount');
    this.getInitData();
  }
  componentDidUpdate() {
    console.log('componentDidUpdate');
  }
  handleClickName = (num: number) => {
    const tipStatus = this.state.tipStatus === 1 ? 2 : 1;
    this.setState({ tipStatus });
  };
  // shouldComponentUpdate(nextProps, nextState) {
  //   console.log('shouldComponentUpdate', nextProps, nextState);
  //   return true;
  // }
  async getInitData() {
    const { data } = await get('/sysMerchantInfo/selectMerchantInfo', {
      id: 4,
    });
    this.setState({
      data,
    });
    console.log(123, data);
  }
  formatPhone(phone: string) {
    if (phone) {
      const start = phone.substr(0, 3);
      const end = phone.substr(phone.length - 4, phone.length);
      return start + '****' + end;
    }
    return '';
  }
  formatEmail(email: string) {
    if (email) {
      const start = email.substr(0, 5);
      return start + '*****com';
    }
    return '';
  }
  async handleVerify(type: number) {
    await get('/sysMerchantInfo/registryMerchant', { id: 4, type });
    message.success('操作成功');
    history.goBack();
  }
  render() {
    const {
      tipStatus,
      data: {
        merchantAccountType,
        contactName,
        smsMobile,
        contactEmail,
        merchantName,
        merchantPcdCode,
        companyRegAddress,
        merchantDoorPic,
        merchantInnerPic,
      },
    } = this.state;
    return (
      <div className="view-auth-wrap">
        {/* <Tips tipStatus={tipStatus} /> */}
        <div className="group-box">
          <div className="title">联系人信息</div>
          <div className="public" onClick={() => this.handleClickName(33)}>
            <div className="label">联系人姓名：</div>
            <div className="value">{contactName}</div>
          </div>
          <div className="public">
            <div className="label">手机号：</div>
            <div className="value">+86 {this.formatPhone(smsMobile)}</div>
          </div>
          <div className="public">
            <div className="label">常用邮箱：</div>
            <div className="value">{this.formatEmail(contactEmail)}</div>
          </div>
        </div>
        {merchantAccountType === 2 ? null : (
          <div className="group-box">
            <div className="title">经营信息</div>
            <div className="public">
              <div className="label">商户名称：</div>
              <div className="value">{merchantName}</div>
            </div>
            {/* <div className="public">
            <div className="label">客服电话：</div>
            <div className="value">+86 186****3700</div>
          </div> */}
            <div className="public">
              <div className="label">经营类目：</div>
              <div className="value">企业 > 其他 > 其他行业</div>
            </div>
            <div className="public">
              <div className="label">经营地址：</div>
              <div className="value">
                {merchantPcdCode ? getName(merchantPcdCode) + companyRegAddress : ''}
              </div>
            </div>
            <div className="public">
              <div className="label">门店门头照片：</div>
              <div className="value">
                <img src={ali(merchantDoorPic, 90)} alt="" />
              </div>
            </div>
            <div className="public">
              <div className="label">门店内景照片：</div>
              <div className="value">
                <img src={ali(merchantInnerPic, 90)} alt="" />
              </div>
            </div>
          </div>
        )}
        <div className="btns-box">
          <Space size={16}>
            <Button onClick={history.goBack()}>取消</Button>
            <Button onClick={() => this.handleVerify(0)}>初审拒绝</Button>
            <Button onClick={() => this.handleVerify(0)} type="primary">
              初审通过
            </Button>
          </Space>
        </div>
      </div>
    );
  }
}

export default ViewAuth;
