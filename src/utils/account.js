export const getUserInfo = () => {
  let userInfo = localStorage.getItem('userInfo');
  userInfo = userInfo ? JSON.parse(userInfo) : null;
  return userInfo;
};

const account = {};

Object.defineProperty(account, 'isLogin', {
  get() {
    return !!getUserInfo();
  },
});

Object.defineProperty(account, 'userInfo', {
  get() {
    return getUserInfo();
  },
});

export default account;
