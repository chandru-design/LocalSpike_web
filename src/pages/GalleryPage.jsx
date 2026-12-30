import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';
import { sessionManager } from '../services/session';

export default function GalleryPage() {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getGalleryImages();
      setImages(res?.result || []);
    } catch {
      showToast('Failed to load gallery', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!sessionManager.getToken()) {
      showToast('Please login to upload', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadGalleryImage(file);
      showToast(res?.message || 'Image upload successful', 'success');
      fetchImages();
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="app-page">
      <Toolbar
        title="Match Gallery"
        variant="purple"
        showBack
        rightSlot={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleUpload}
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              title="Upload Photo"
              aria-label="Upload Photo"
            >
              <Upload size={22} />
            </button>
          </>
        }
      />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading gallery...
          </div>
        ) : images.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No gallery images yet. Tap the upload icon to add photos!
          </div>
        ) : (
          <div className="gallery-grid">
            {images.map((img) => (
              <div
                key={img._id || img.url}
                className="gallery-item"
                onClick={() => setPreviewUrl(img.url)}
              >
                <img src={img.url} alt="Match Gallery" />
              </div>
            ))}
          </div>
        )}
      </main>

      {previewUrl && (
        <div className="modal-backdrop" onClick={() => setPreviewUrl('')}>
          <div
            style={{ position: 'relative', maxWidth: '90vw', maxHeight: '85vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPreviewUrl('')}
              style={{
                position: 'absolute',
                top: -44,
                right: 0,
                background: 'rgba(255,255,255,0.2)',
                color: '#ffffff',
              }}
            >
              <X size={22} />
            </button>
            <img
              src={previewUrl}
              alt="Full view"
              style={{ maxWidth: '90vw', maxHeight: '80vh', borderRadius: 12, display: 'block' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
