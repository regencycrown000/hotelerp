import { useState } from 'react';
import { UploadCloud, XCircle, Image as ImageIcon } from 'lucide-react';
import { newId, useActiveProperty, usePms } from '../../../store/pmsStore';

export default function PhotoGallery() {
  const { property, propertyId } = useActiveProperty();
  const [properties, setProperties] = usePms('properties');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const photos = Array.isArray(property?.photos) ? property.photos : [];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 500 * 1024) {
      alert('Image size should not be more than 500KB.');
      e.target.value = null;
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!selectedFile) return alert('Please select a file first.');
    if (photos.length >= 16) return alert('Maximum 16 photos allowed per hotel.');
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const nextPhoto = {
        id: newId('PH'),
        name: selectedFile.name,
        url: reader.result,
        addedAt: new Date().toISOString(),
      };
      setProperties(
        properties.map((p) => (p.id === propertyId ? { ...p, photos: [...(p.photos || []), nextPhoto] } : p))
      );
      setSelectedFile(null);
      setIsUploading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;
    setProperties(
      properties.map((p) => (p.id === propertyId ? { ...p, photos: (p.photos || []).filter((ph) => ph.id !== id) } : p))
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Photo Gallery</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage visual assets for <span className="font-bold text-[#000082]">{property?.name}</span> ({photos.length}/16 photos).
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Photo Gallery Upload</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleUpload} className="space-y-4 max-w-3xl">
            <div className="flex items-center border border-slate-300 rounded overflow-hidden bg-slate-50">
              <input
                type="file"
                accept=".jpg,.jpeg,.gif,.png"
                onChange={handleFileChange}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:border-r file:border-slate-300 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
              />
            </div>
            <p className="text-xs text-slate-500">
              Image size should not be more than 500KB. Accepted: jpg, jpeg, gif, png. Up to 16 photos per property.
            </p>
            <button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="flex items-center px-6 py-2 bg-teal-500 text-white rounded text-sm font-bold hover:bg-teal-600 transition-colors disabled:opacity-50 shadow-sm"
            >
              <UploadCloud className="w-4 h-4 mr-2" />
              {isUploading ? 'Uploading...' : 'Upload Photo'}
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        {photos.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No photos uploaded for {property?.name} yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 aspect-video">
                <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleDelete(photo.id)}
                  className="absolute top-2 right-2 p-1 bg-white/90 text-rose-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow"
                  title="Delete photo"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
