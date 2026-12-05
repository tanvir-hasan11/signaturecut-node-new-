import React, { useRef, useState } from 'react';
import { Link2, RotateCcw, Upload } from 'lucide-react';
import { compressImageFile, isDataUrl } from '../../utils/imageUpload';
import { SafeImage } from '../SafeImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  defaultValue?: string;
  previewAlt?: string;
  previewClassName?: string;
  maxDimension?: number;
  preserveTransparency?: boolean;
  helperText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  defaultValue,
  previewAlt,
  previewClassName = 'w-16 h-16 rounded object-cover shrink-0',
  maxDimension = 720,
  preserveTransparency = false,
  helperText,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const uploaded = isDataUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDimension,
        preserveTransparency,
      });
      onChange(compressed);
      setShowUrlInput(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
        {label}
      </span>

      <div className="rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container/70 border border-light-outline-variant dark:border-dark-outline-variant p-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <SafeImage
            src={value || defaultValue}
            alt={previewAlt || label}
            fallbackLabel={previewAlt || label}
            className={`${previewClassName} border border-light-outline-variant dark:border-dark-outline-variant`}
          />

          <div className="flex-1 min-w-[160px] flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowUrlInput((v) => !v)}
                className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-sm hover:border-champagne-gold"
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>{showUrlInput ? 'Hide URL' : 'Paste URL'}</span>
              </button>

              {defaultValue && value !== defaultValue && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    onChange(defaultValue);
                  }}
                  className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <p className="font-body text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {uploaded
                ? 'Custom photo uploaded from device (auto-optimized).'
                : helperText || 'Upload from phone/computer (JPG, PNG, WebP) or paste link.'}
            </p>
          </div>
        </div>

        {showUrlInput && (
          <input
            type="text"
            value={uploaded ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /src/assets/images/..."
            className="w-full min-h-[40px] sm:min-h-[36px] rounded px-3 py-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        )}

        {error && (
          <p className="font-body text-label-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};
