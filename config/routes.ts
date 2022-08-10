export default [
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
    name: '提现审核', //提现审核
    icon: 'table',
    path: '/withdrawalAudit',
    component: './WithdrawalAudit',
  },
  {
    name: '公告管理',
    path: '/notice',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '公告列表',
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
    name: '付费管理',
    path: '/payment',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '订购单管理',
        path: '/payment/orderManage',
        component: './Payment/OrderManage',
      },
      {
        hideInMenu: true,
        name: '订购单详情',
        path: '/payment/orderDetail',
        component: './Payment/OrderDetail',
      },
      {
        name: '付费项管理',
        path: '/payment/payItem',
        component: './Payment/PayItem',
      },
      {
        hideInMenu: true,
        name: '添加付费项',
        path: '/payment/addPayItem',
        component: './Payment/AddPayItem',
      },
      {
        name: '付费项规格',
        path: '/payment/payItemRules',
        component: './Payment/PayItemRules',
      },
    ],
  },
  {
    name: '用户管理',
    icon: 'table',
    path: '/userManage',
    routes: [
      {
        name: '用户信息',
        path: '/userManage/userInfo',
        component: './UserManage/UserList',
      },
    ],
  },
  {
    name: '页面管理',
    icon: 'table',
    path: '/pageManage',
    routes: [
      {
        hideInMenu: true,
        path: '/pageManage/configDataDetail',
        component: './PageManage/ConfigDataDetail',
      },
      {
        name: '数据文件',
        path: '/pageManage/configDataList',
        component: './PageManage/ConfigDataList',
      },
      {
        name: '页面列表',
        path: '/pageManage/pageList',
        component: './PageManage/PageList',
      },
      {
        name: '功能列表',
        path: '/pageManage/functionList',
        component: './PageManage/FunctionList',
      },
    ],
  },
  {
    name: '产品',
    path: '/product',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '产品信息',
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
        name: 'api管理',
        path: '/product/apiManage',
        icon: 'SnippetsOutlined',
        component: './Product/ApiManage',
      },
      {
        name: '权限管理',
        path: '/product/authority',
        icon: 'SnippetsOutlined',
        component: './Authority',
      },
    ],
  },
  {
    name: '子产品',
    path: '/subProduct',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '子产品列表',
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
    name: '应用',
    path: '/apply',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '应用列表',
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
    name: '数字应用',
    path: '/numberApply',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '数字应用列表',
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
    name: '分类',
    path: '/classify',
    icon: 'SnippetsOutlined',
    routes: [
      {
        name: '分类列表',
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
    name: '进件审核',
    icon: 'FileDoneOutlined',
    routes: [
      {
        name: '进件列表',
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
    name: '联系我们',
    path: '/contactUs',
    icon: 'ContactsOutlined',
    routes: [
      {
        name: '登记列表',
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
    path: '/xzCloud',
    name: '象征云',
    icon: 'CloudOutlined',
    routes: [
      {
        name: 'API管理',
        path: '/xzCloud/apiManage',
        routes: [
          {
            name: 'API分类',
            path: '/xzCloud/apiManage/apiClassify/list',
            component: './XzCloud/ApiManage/ApiClassify/list/index',
          },
          {
            name: '消息列表',
            path: '/xzCloud/apiManage/messageList/list',
            component: './XzCloud/ApiManage/MessageList/list/index',
          },
          {
            name: 'API列表',
            path: '/xzCloud/apiManage/apiList/list',
            component: './XzCloud/ApiManage/ApiList/list/index',
          },
        ],
      },
      {
        name: '应用审核',
        path: '/xzCloud/appCheck',
        routes: [
          {
            name: '应用审核',
            path: '/xzCloud/appCheck/appCheck',
            component: './XzCloud/ApiManage/AppCheckS/list/index',
          },
        ],
      },
    ],
  },
  {
    path: '/weapp',
    name: '小程序管理',
    icon: 'CloudOutlined',
    routes: [
      {
        name: '查询模板列表',
        path: '/weapp/templateList',
        component: './TemplateList/list/index',
      },
      {
        name: '模板库',
        path: '/weapp/templateCollection',
        component: './Templates/list/index',
      },
    ],
  },
  {
    path: '/gmc',
    name: 'gmc管理',
    icon: 'CloudOutlined',
    routes: [
      {
        name: '计算项管理',
        path: '/gmc/computeItem',
        component: './Gmc/Computed/list/index',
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
];
