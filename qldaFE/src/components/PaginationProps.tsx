interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
    return (
        <div className="flex items-center space-x-2">
            <button
                className="px-3 py-1 rounded border disabled:opacity-50"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
            >
                Trước
            </button>
            <span className="px-2 text-sm">
                Trang {currentPage} / {totalPages}
            </span>
            <button
                className="px-3 py-1 rounded border disabled:opacity-50"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
            >
                Sau
            </button>
        </div>
    );
}
