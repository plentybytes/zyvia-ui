import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';

interface FileInputProps {
  id?: string;
  label: string;
  accept?: string;
  onChange: (file: File | null) => void;
  error?: string;
}

export function FileInput({ id = 'file-input', label, accept, onChange, error }: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  function handleFile(file: File | null) {
    setFileName(file?.name ?? null);
    onChange(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0] ?? null);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${label} — click or drag and drop`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onClick={() => inputRef.current?.click()}
        className={`flex min-h-[80px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        } ${error ? 'border-red-400' : ''}`}
      >
        {fileName ? (
          <span className="font-medium text-gray-800">{fileName}</span>
        ) : (
          <>
            <span className="text-gray-500">Drag & drop or click to select</span>
            {accept && (
              <span className="mt-1 text-xs text-gray-400">{accept}</span>
            )}
          </>
        )}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="sr-only"
        aria-hidden="true"
      />
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
