// https://umijs.org/config/
import { defineConfig } from 'umi';
import defaultSettings from './defaultSettings';
import proxy from './proxy';

const { REACT_APP_ENV, REACT_APP_API_ENV } = process.env;

export default defineConfig({
  hash: true,
  antd: {},
  dva: {
    hmr: true,
  },
  layout: {
    name: '象征技术运营后台',
    locale: true,
    siderWidth: 208,
    logo: '/logo.png',
  },
  locale: {
    // default zh-CN
    default: 'zh-CN',
    // default true, when it is true, will use `navigator.language` overwrite default
    antd: true,
    baseNavigator: true,
  },
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  targets: {
    ie: 11,
  },
  // umi routes: https://umijs.org/docs/routing
  routes: [
    {
      path: '/user',
      layout: false,
      routes: [
        {
          name: 'login',
          path: '/user/login',
          component: './user/login',
        },
        // {
        //   name: '空白页面',
        //   icon: 'smile',
        //   path: '/userinfo',
        //   component: './UserInfo',
        // },
      ],
    }, // {
    //   path: '/welcome',
    //   name: 'welcome',
    //   icon: 'smile',
    //   component: './Welcome',
    // },
    // {
    //   path: '/admin',
    //   name: 'admin',
    //   icon: 'crown',
    //   access: 'canAdmin',
    //   component: './Admin',
    //   routes: [
    //     {
    //       path: '/admin/sub-page',
    //       name: 'sub-page',
    //       icon: 'smile',
    //       component: './Welcome',
    //     },
    //   ],
    // },
    {
      name: 'withdrawalAudit', //提现审核
      icon: 'table',
      path: '/withdrawalAudit',
      component: './WithdrawalAudit',
    },
    {
      path: '/notice',
      name: 'notice',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/notice/list',
          component: './Notice/NoticeList',
        },
        {
          path: '/notice/detail',
          component: './Notice/NoticeDetail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/payment',
      name: 'payment',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'orderManage',
          path: '/payment/orderManage',
          component: './Payment/OrderManage',
        },
        {
          hideInMenu: true,
          name: 'orderDetail',
          path: '/payment/orderDetail',
          component: './Payment/OrderDetail',
        },
        {
          name: 'payItem',
          path: '/payment/payItem',
          component: './Payment/PayItem',
        },
        {
          hideInMenu: true,
          name: 'addPayItem',
          path: '/payment/addPayItem',
          component: './Payment/AddPayItem',
        },
        {
          name: 'payItemRules',
          path: '/payment/payItemRules',
          component: './Payment/PayItemRules',
        },
      ],
    },
    {
      name: 'userManage',
      icon: 'table',
      path: '/userManage',
      routes: [
        {
          name: 'userInfo',
          path: '/userManage/userInfo',
          component: './UserManage/UserList',
        },
      ],
    },
    {
      name: 'pageManage',
      icon: 'table',
      path: '/pageManage',
      routes: [
        {
          hideInMenu: true,
          path: '/pageManage/configDataDetail',
          component: './PageManage/ConfigDataDetail',
        },
        {
          name: 'ConfigDataList',
          path: '/pageManage/configDataList',
          component: './PageManage/ConfigDataList',
        },
        {
          name: 'PageList',
          path: '/pageManage/pageList',
          component: './PageManage/PageList',
        },
        {
          name: 'FunctionList',
          path: '/pageManage/functionList',
          component: './PageManage/FunctionList',
        },
      ],
    },
    {
      path: '/product',
      name: 'product',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/product/list',
          component: './Product/ProductList',
        },
        {
          path: '/product/detail',
          component: './Product/ProductDetail',
          hideInMenu: true,
        },
        {
          name: 'apiManage',
          path: '/product/apiManage',
          icon: 'SnippetsOutlined',
          component: './Product/ApiManage',
        },
        {
          name: 'authority',
          path: '/product/authority',
          icon: 'SnippetsOutlined',
          component: './Authority',
        },
      ],
    },
    {
      path: '/subProduct',
      name: 'subProduct',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/subProduct/list',
          component: './SubProduct/SubProductList',
        },
        {
          path: '/subProduct/detail',
          component: './SubProduct/SubProductDetail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/apply',
      name: 'apply',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/apply/list',
          component: './Apply/ApplyList',
        },
        {
          path: '/Apply/detail',
          component: './Apply/ApplyDetail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/numberApply',
      name: 'numberApply',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/numberApply/list',
          component: './NumberApply/ApplyList',
        },
        {
          path: '/numberApply/detail',
          component: './NumberApply/ApplyDetail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/classify',
      name: 'classify',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/classify/list',
          component: './Classify/ClassifyList',
        },
        {
          path: '/classify/detail',
          component: './Classify/ClassifyDetail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/inputVerify',
      name: 'inputVerify',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/inputVerify/list',
          component: './InputVerify/List',
        },
        {
          path: '/inputVerify/detail',
          component: './InputVerify/Detail',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/contactUs',
      name: 'contactUs',
      icon: 'SnippetsOutlined',
      routes: [
        {
          name: 'list',
          icon: 'SnippetsOutlined',
          path: '/contactUs/list',
          component: './ContactUs/list/index',
        },
        {
          path: '/contactUs/detail',
          component: './ContactUs/detail/index',
          hideInMenu: true,
        },
      ],
    },
    {
      path: '/',
      redirect: '/welcome',
    },
    {
      component: './404',
    },
  ],
  // Theme for antd: https://ant.design/docs/react/customize-theme-cn
  theme: {
    // ...darkTheme,
    'primary-color': defaultSettings.primaryColor,
  },
  // @ts-ignore
  title: false,
  ignoreMomentLocale: true,
  proxy: proxy[REACT_APP_ENV || 'dev'],
  manifest: {
    basePath: '/',
  },
  define: {
    REACT_APP_API_ENV: REACT_APP_API_ENV || 'pro',
  },
});
