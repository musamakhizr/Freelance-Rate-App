import { hourlyRate } from '../domain/rate';
import { useData } from '../store';

/** The plan, the quotes, and the lowest rate. The rate is null when the plan or its paid hours are missing. */
export function useWork() {
  const { data, change } = useData();
  return { ...data, hourly: (data.plan && hourlyRate(data.plan)) || null, change };
}
