import pocketbaseService from "@/services/PocketBaseService";
import { DocumentEditor } from "@onlyoffice/document-editor-react";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";

function onDocumentReady(event) {
  console.log("Document is loaded. event: ", event);
}

function onLoadComponentError(errorCode, errorDescription) {
  switch (errorCode) {
    case -1: // Unknown error loading component
      console.log(errorDescription);
      break;

    case -2: // Error load DocsAPI from http://documentserver/
      console.log(errorDescription);
      break;

    case -3: // DocsAPI is not defined
      console.log(errorDescription);
      break;
  }
}

async function onRequestSaveAs(id, data, updateFileCallback) {
  const fileBlob = await downloadFileFromUrl(data.data.url);
  const fileName = data.data.title;
  const file = new File([fileBlob], fileName, { type: fileBlob.type })
  const attachmentFileUpdate = await pocketbaseService.updateFile(id, file, fileName);

  // update lại thông tin file ra bên ngoài (đang là update url mới của file)
  updateFileCallback(attachmentFileUpdate);
}

const POCKETBASE_URL = import.meta.env.VITE_ONLYOFFICE_URL || 'http://192.168.100.100:8090';
const API_URL = import.meta.env.VITE_API_URL || 'http://192.168.100.14:8083/api';

const downloadFileFromUrl = async (url: string) => {
  // Route OnlyOffice DS downloads through Vite proxy to avoid CORS in dev
  const proxiedUrl = url.startsWith(POCKETBASE_URL + "/")
    ? url.replace(POCKETBASE_URL + "/", "/oo-cache/")
    : url;
  const response = await fetch(proxiedUrl);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`);
  }
  return await response.blob();
};

export default function MyOnlyOffice(props: { fileUrl: string, fileName: string, id: string, onUpdateFile, editable?: boolean }) {
  const editable = props.editable ?? false;
  // Initialize states
  const [forceRefresh, setForceRefresh] = useState("initial");
  const [fileUrl, setFileUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editorKey, setEditorKey] = useState("initial");
  const [documentKey, setDocumentKey] = useState(null);
  let fileExtension = props.fileName.split('.').pop()?.toLowerCase();

  // Generate new keys when component mounts to force fresh instance
  useEffect(() => {
    const uniqueId = Math.random().toString(36).substring(2, 9);
    console.log("Component mounted with unique ID:", uniqueId);

    setForceRefresh(uniqueId);
    setEditorKey(generateEditorKey(uniqueId));
  }, []);

  useLayoutEffect(() => {
    setIsLoading(true);
    const fetchFileUrl = async () => {
      try {
        // Clear browser cache for this URL pattern
        const cache = await caches.open('onlyoffice-cache');
        cache.keys().then(keys => {
          keys.forEach(key => cache.delete(key));
        });

        // Add comprehensive cache busting
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 15);
        const url = `${await pocketbaseService.getFileUrlById(props.id)}?v=${timestamp}&_r=${random}&_nocache=${forceRefresh}&_t=${Date.now()}`;

        console.log("Fetching file URL:", url);
        setFileUrl(url);
        setDocumentKey(generateDocumentKey(props.id, forceRefresh));
        setIsLoading(false);
      } catch (error) {
        if (error?.message?.includes("autocancelled")) return;
        console.error("Error fetching file:", error);
        setIsLoading(false);
      }
    };
    fetchFileUrl();
  }, [props.id, forceRefresh]); // Add forceRefresh to dependencies


  function generateEditorKey(forceRefreshArg: string = forceRefresh): string {
    // Include forceRefresh in key to ensure unique key per mount
    return `onlyoffice-${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${forceRefreshArg}`;
  }

  const generateDocumentKey = useCallback((fileId: string, forceRefreshArg: string = forceRefresh): string => {
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    // Include forceRefresh to make documentKey unique per session
    return `${fileId}_${timestamp}_${randomSuffix}_${forceRefreshArg}`;
  }, [forceRefresh]);

  const addCacheBustingParams = useCallback((url: string): string => {
    if (!url) return url;

    const separator = url.includes('?') ? '&' : '?';
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);

    return `${url}${separator}_cb=${timestamp}&_rnd=${randomSuffix}&_fr=${forceRefresh}`;
  }, [forceRefresh]);
  
  const MAP_FILETYPE_TO_DOCTYPETYPE = {
    // Word documents
    "doc": "word", "docm": "word", "docx": "word", "dot": "word", "dotm": "word", "dotx": "word",
    "epub": "word", "fb2": "word", "fodt": "word", "htm": "word", "html": "word", "md": "word",
    "hwp": "word", "hwpx": "word", "mht": "word", "mhtml": "word", "odt": "word", "ott": "word",
    "pages": "word", "rtf": "word", "stw": "word", "sxw": "word", "txt": "word", "wps": "word",
    "wpt": "word", "xml": "word",

    // Spreadsheets
    "csv": "cell", "et": "cell", "ett": "cell", "fods": "cell", "numbers": "cell", "ods": "cell",
    "ots": "cell", "sxc": "cell", "xls": "cell", "xlsb": "cell", "xlsm": "cell", "xlsx": "cell",
    "xlt": "cell", "xltm": "cell", "xltx": "cell",

    // Presentations
    "dps": "slide", "dpt": "slide", "fodp": "slide", "key": "slide", "odg": "slide", "odp": "slide",
    "otp": "slide", "pot": "slide", "potm": "slide", "potx": "slide", "pps": "slide", "ppsm": "slide",
    "ppsx": "slide", "ppt": "slide", "pptm": "slide", "pptx": "slide", "sxi": "slide",

    // PDF documents
    "djvu": "pdf", "oxps": "pdf", "pdf": "pdf", "xps": "pdf",

    // Diagrams
    "vsdm": "diagram", "vsdx": "diagram", "vssm": "diagram", "vssx": "diagram", "vstm": "diagram", "vstx": "diagram"
  };

  // Block render when loading or no data
  if (isLoading || !fileUrl || !documentKey) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Lỗi khi tải văn bản, Vui lòng thử lại!</p>
        </div>
      </div>
    );
  }

  return (
    <DocumentEditor
      id="docxEditor"
      key={editorKey}
      documentServerUrl={POCKETBASE_URL}
      config={{
        document: {
          fileType: fileExtension,
          key: documentKey,
          title: props.fileName,
          url: addCacheBustingParams(fileUrl),
        },
        documentType: MAP_FILETYPE_TO_DOCTYPETYPE[fileExtension] || "error",
        editorConfig: {
          mode: editable ? "edit" : "view",
          callbackUrl: API_URL + "/public/only-office/edit",
          // callbackUrl: `${window.location.origin}/api/onlyoffice/callback`
        },
      }}
      events_onDocumentReady={onDocumentReady}
      onLoadComponentError={onLoadComponentError}
      events_onRequestSaveAs={(e) => onRequestSaveAs(props.id, e, props.onUpdateFile)}
    />
  )
}
