import { loadWork } from './data/rateRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadWork);
