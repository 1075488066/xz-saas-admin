const Config = {
  base: {
    ossDomain: 'http://static.xzintl.com/',
  },
  dev: {},
  beta: {},
  prod: {
    ossDomain: 'https://saasoss.xzintl.com/',
  },
};

export default { ...Config.base, ...Config[REACT_APP_API_ENV || 'prod'] };
