export interface ApiResponse<T> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T;
  currentPage?: number;
  pageSize?: number;
  totalPage?: number;
  totalRecord?: number;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  last: boolean
}