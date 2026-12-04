/** One page of a paginated collection. */
export interface Page<T> {
  items: T[];
  total: number;
}
