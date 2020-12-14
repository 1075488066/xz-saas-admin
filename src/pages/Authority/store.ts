export interface StoreValue {
  authTree: any;
  treeLoading: boolean;
  currentProduct: any;
  currentNode: any;
  currentApiList: any;
  totalApiList: any;
  totalPageList: any;
  currentPageList: any;
  isEdit: boolean;
  isPage: number;
  isApp: boolean;
  isNoSet: boolean;
  noSetNode: any;
}
const initState = {
  authTree: [],
  treeLoading: false,
  currentProduct: null,
  currentNode: null,
  totalApiList: [],
  currentApiList: [],
  totalPageList: [],
  currentPageList: [],
  isEdit: false,
  isPage: 0,
  isApp: false,
  isNoSet: false,
  noSetNode: null,
};
const reducer = (state: StoreValue, action: any) => {
  switch (action.type) {
    case 'setAuthTree':
      return {
        ...state,
        authTree: action.value,
        treeLoading: false,
      };
    case 'setTreeLoading':
      return {
        ...state,
        treeLoading: true,
      };
    case 'setCurrentProduct':
      return {
        ...state,
        currentProduct: action.value,
        currentNode: action.value,
      };
    case 'setCurrentNode':
      return {
        ...state,
        currentNode: action.value,
      };
    case 'setIsEdit':
      return {
        ...state,
        isEdit: action.value,
      };
    case 'setTotalApiList':
      return {
        ...state,
        totalApiList: action.value,
      };
    case 'setCurrentApiList':
      return {
        ...state,
        currentApiList: action.value,
      };
    case 'setTotalPageList':
      return {
        ...state,
        totalPageList: action.value,
      };
    case 'setCurrentPageList':
      return {
        ...state,
        currentPageList: action.value,
      };
    case 'setIsPage':
      return {
        ...state,
        isPage: action.value,
      };
    case 'setIsApp':
      return {
        ...state,
        isApp: action.value,
      };
    case 'setIsNoSet':
      return {
        ...state,
        ...action.value,
      };
    case 'resetStore':
      return initState;
    default:
      return state;
  }
};

export { initState, reducer };
