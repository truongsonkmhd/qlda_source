import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MyOnlyOffice from "../ui/myOnlyOffice";
import { getDownloadUrl } from "@/lib/utils";
import { useState } from "react";

interface FileViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editable?: boolean,
  file: {
    id: string | number;
    name: string;
    url: string;
    type: string;
  } | null;
}

export default function FileViewerDialog({
  open,
  onOpenChange,
  file,
  editable
}: FileViewerDialogProps) {

  if (!file) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {file.type === "pdf" ? (
        // Giao diện cho trình xem PDF
        <DialogContent className="max-w-5xl w-full h-[90vh] flex flex-col p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>{file.name}</DialogTitle>
          </DialogHeader>
          {/* Container cho iframe, cho phép nó lấp đầy không gian còn lại */}
          <div className="flex-1 mt-4">
            <iframe
              src={getDownloadUrl(file.url, file.name)}
              className="w-full h-full border rounded-md" // Thêm border và bo góc
              title={file.name}
            />
          </div>
        </DialogContent>
      ) : (
        // Giao diện cho OnlyOffice, chiếm toàn bộ không gian dialog
        <DialogContent className="p-0 border-0 w-[95vw] h-[95vh] max-w-none rounded-lg overflow-hidden">
          {/* MyOnlyOffice sẽ lấp đầy toàn bộ DialogContent */}
          <MyOnlyOffice
            fileUrl={file.url}
            fileName={file.name}
            id={String(file.id)}
            editable={editable}
            onUpdateFile={(fileUpdated) => {
              // Xử lý khi có sự thay đổi trong file
              if (fileUpdated?.url)
                file.url = fileUpdated.url;
            }}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}