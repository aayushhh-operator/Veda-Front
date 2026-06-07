import React, { useState, useRef } from 'react';
import { Upload, File, X, AlertTriangle, Loader2 } from 'lucide-react';

interface FileUploadProps {
  onTextExtracted: (text: string) => void;
  onFileCleared: () => void;
}

const MAX_FILES = 10;

export default function FileUpload({ onTextExtracted, onFileCleared }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const readTextFile = (selectedFile: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          resolve(text);
        } else {
          reject(new Error(`${selectedFile.name} is empty.`));
        }
      };

      reader.onerror = () => {
        reject(new Error(`Error reading ${selectedFile.name}.`));
      };

      reader.readAsText(selectedFile);
    });

  const extractPdfText = async (selectedFile: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', selectedFile);

    const response = await fetch('/api/parse-pdf', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Failed to parse ${selectedFile.name}`);
    }

    const data = await response.json();
    if (!data.text) {
      throw new Error(`Could not extract readable text from ${selectedFile.name}.`);
    }

    return data.text;
  };

  const extractFileText = async (selectedFile: File): Promise<string> => {
    const fileType = selectedFile.type;
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    const isImage =
      fileType.startsWith('image/') ||
      ['png', 'jpg', 'jpeg', 'webp', 'bmp'].includes(extension || '');

    if (extension === 'txt' || fileType === 'text/plain') {
      return readTextFile(selectedFile);
    }

    if (extension === 'pdf' || fileType === 'application/pdf' || isImage) {
      return extractPdfText(selectedFile);
    }

    throw new Error(`${selectedFile.name} is not supported. Please upload PDF, TXT, or image files only.`);
  };

  const processFiles = async (selectedFiles: FileList | File[]) => {
    setError(null);
    setLoading(true);

    const incomingFiles = Array.from(selectedFiles);
    const nextFiles = [...files, ...incomingFiles];

    if (nextFiles.length > MAX_FILES) {
      setError(`You can upload a maximum of ${MAX_FILES} files.`);
      setLoading(false);
      return;
    }

    try {
      const extractedTexts = await Promise.all(
        nextFiles.map(async (selectedFile) => ({
          name: selectedFile.name,
          text: await extractFileText(selectedFile),
        })),
      );

      setFiles(nextFiles);
      onTextExtracted(
        extractedTexts
          .map(({ name, text }) => `--- ${name} ---\n${text}`)
          .join('\n\n'),
      );
    } catch (err: any) {
      console.error('File extraction error:', err);
      setError(err.message || 'Error extracting file text. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const removeFiles = () => {
    setFiles([]);
    setError(null);
    onFileCleared();
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const triggerInput = () => {
    inputRef.current?.click();
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,.bmp,image/*"
        multiple
        onChange={handleChange}
      />

      {files.length === 0 ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerInput}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? 'border-primary bg-primary/5 scale-[0.99]'
              : 'border-border/60 hover:border-primary/50 hover:bg-muted/10'
          }`}
        >
          <div className="p-3 bg-muted/60 border border-border/40 rounded-full mb-3 text-muted-foreground group-hover:text-primary transition-colors">
            <Upload className="h-6 w-6 animate-float" />
          </div>
          <p className="text-sm font-semibold mb-1 text-center">
            Drag & drop reference material here
          </p>
          <p className="text-xs text-muted-foreground text-center">
            Supports up to {MAX_FILES} PDF, TXT, or image files
          </p>
        </div>
      ) : (
        <div className="border rounded-xl p-4 bg-muted/20 border-border flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <File className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate max-w-[250px] sm:max-w-[400px]">
                {files.length} file{files.length === 1 ? '' : 's'} attached
              </p>
              <div className="text-xs text-muted-foreground space-y-0.5 max-h-20 overflow-y-auto pr-2">
                {files.map((uploadedFile) => (
                  <p key={`${uploadedFile.name}-${uploadedFile.size}`} className="truncate">
                    {uploadedFile.name} ({formatSize(uploadedFile.size)})
                  </p>
                ))}
                {loading && <p>Extracting text...</p>}
                {!loading && !error && <p>Text extracted</p>}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={removeFiles}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mt-2.5 flex items-start gap-2 text-xs text-destructive bg-destructive/10 p-2.5 rounded-lg border border-destructive/20 animate-fade-in">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
