import { Effect, ImmerReducer, Reducer, Subscription } from 'umi';

export interface TestModelState {
  num: number;
}

export interface TestModelType {
  namespace: 'test';
  state: TestModelState;
  effects: {
    query: Effect;
  };
  reducers: {
    save: Reducer<TestModelState>;
    // 启用 immer 之后
    // save: ImmerReducer<IndexModelState>;
  };
  subscriptions: { setup: Subscription };
}

const IndexModel: TestModelType = {
  namespace: 'test',
  state: {
    num: 0,
  },
  reducers: {
    add(state) {
      return { ...state, num: state.num + 1 };
    },
  },
};
